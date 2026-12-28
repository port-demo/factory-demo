// The agent's own clone of the repository, what changed in it, and the headless Claude Code session working there.
import { execFileSync, spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'

// Its git directory is the agent's to write, so the runner's own git reads run nothing configured there.
const SAFE = ['-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null']

export const git = (repo, ...args) =>
  execFileSync('git', [...SAFE, '-C', repo, ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })

export const slug = (task) =>
  task.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'task'

const HERE = fileURLToPath(new URL('.', import.meta.url))

// The author for commits. Often it is set in one checkout only, not globally, so the folder you start in is asked
// first and then the checkout this agent lives in.
export function author(folders) {
  return ['user.name', 'user.email'].map((key) => {
    for (const folder of folders) {
      try {
        const value = git(folder, 'config', key).trim()
        if (value) return [key, value]
      } catch {}
    }
    return [key, '']
  })
}

export function prepare(source, dir, branch, from = [process.cwd(), HERE]) {
  const who = author(from)
  // Found out now, not after the work is done and cannot be committed.
  if (who.some(([, value]) => !value)) throw new Error('git has no author name and email: set them with git config --global user.name and user.email')
  const repo = join(dir, 'repo')
  execFileSync('git', ['clone', '--quiet', source, repo], { stdio: ['ignore', 'pipe', 'pipe'] })
  const base = git(repo, 'rev-parse', '--abbrev-ref', 'HEAD').trim()
  const start = git(repo, 'rev-parse', 'HEAD').trim()
  git(repo, 'switch', '--quiet', '-c', branch)
  for (const [key, value] of who) git(repo, 'config', key, value)
  return { repo, base, start }
}

const untracked = (repo) => git(repo, 'ls-files', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean)

// Everything that differs from where the work started: committed, edited, or new.
export function changedFiles(repo, start) {
  const tracked = git(repo, 'diff', '--numstat', '--no-renames', '--no-ext-diff', '--no-textconv', start)
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [added, removed, file] = line.split('\t')
      return { file, added: Number(added) || 0, removed: Number(removed) || 0 }
    })
  const fresh = untracked(repo).map((file) => {
    let text = ''
    try {
      text = readFileSync(join(repo, file), 'utf8')
    } catch {}
    return { file, added: text ? text.replace(/\n$/, '').split('\n').length : 0, removed: 0 }
  })
  return [...tracked, ...fresh]
}

export function fullDiff(repo, start) {
  const tracked = git(repo, 'diff', '--no-ext-diff', '--no-textconv', start)
  const fresh = untracked(repo).map((file) => {
    try {
      return git(repo, 'diff', '--no-ext-diff', '--no-textconv', '--no-index', '/dev/null', file)
    } catch (error) {
      // --no-index exits 1 when the files differ.
      return error.stdout ?? ''
    }
  })
  return [tracked, ...fresh].join('')
}

export const RESULT = {
  type: 'object',
  properties: {
    outcome: { type: 'string', enum: ['done', 'blocked'] },
    summary: { type: 'string', description: 'two sentences: what changed, or what stopped you' },
    pr_url: { type: 'string', description: 'empty if no pull request was opened' },
    checks: { type: 'array', items: { type: 'string' }, description: 'each check you ran and what it showed' },
  },
  required: ['outcome', 'summary', 'checks'],
}

export const instructions = ({ base, branch }) => `You are working alone on one task, in your own fresh clone, on branch ${branch} (cut from ${base}). Nobody can answer questions while you work: make reasonable choices and say what you assumed.
Show your plan as you go, each on its own line of a message:
PLAN: first step | second step | third step
STEP: 2
Send PLAN before any other work (2 to 6 short steps, send it again if it changes) and STEP when you move to a step.
Make the smallest complete change. Check it with the project's own tests and build before you finish, and add a test when behaviour changes.
Then commit (the author is already configured: never set or invent one), push ${branch} and open a pull request against ${base} with gh. Never merge it, force-push, or push to ${base}. If you cannot push or open the pull request, leave the commit and say why.`

// The plan lines are for the plan panel; the rest of the message is for the log.
export function readPlan(text, plan) {
  let next = plan
  const rest = []
  for (const line of text.split('\n')) {
    const planned = line.match(/^\W*PLAN:\s*(.+?)\W*$/)
    const step = line.match(/^\W*STEP:\s*(\d+)/)
    if (planned) next = { steps: planned[1].split('|').map((s) => s.trim()).filter(Boolean), at: 0 }
    else if (step) next = { ...next, at: Number(step[1]) - 1 }
    else rest.push(line)
  }
  return { plan: next, text: rest.join('\n').trim() }
}

export const BLOCKED = ['Bash(gh pr merge:*)', 'Bash(git push --force:*)', 'Bash(git push -f:*)']

// One turn of the session. It keeps this laptop's GitHub sign-in, because it has to push.
export function runClaude({ cwd, model, prompt, system, resume, onEvent }) {
  const args = [
    '-p', '--output-format', 'stream-json', '--verbose',
    '--model', model,
    '--strict-mcp-config', '--setting-sources', 'project', '--disable-slash-commands',
    '--settings', JSON.stringify({ autoMemoryEnabled: false }),
    '--tools', 'Bash,Read,Edit,Write,Glob,Grep',
    '--permission-mode', 'auto', '--disallowedTools', BLOCKED.join(','),
    '--append-system-prompt', system,
    '--json-schema', JSON.stringify(RESULT),
  ]
  if (resume) args.push('--resume', resume)
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('CLAUDE')))
  const child = spawn('claude', args, { cwd, env: { ...env, GIT_TERMINAL_PROMPT: '0' }, stdio: ['pipe', 'pipe', 'pipe'] })
  const done = new Promise((resolve, reject) => {
    let result
    let stderr = ''
    child.stderr.on('data', (chunk) => (stderr += chunk))
    createInterface({ input: child.stdout }).on('line', (line) => {
      let event
      try {
        event = JSON.parse(line)
      } catch {
        return
      }
      if (event.type === 'result') result = event
      onEvent(event)
    })
    child.on('error', reject)
    child.on('close', (code) => {
      if (!result || result.is_error) reject(new Error(result?.result || stderr.trim() || `claude exited with ${code}`))
      else resolve(result)
    })
    child.stdin.end(prompt)
  })
  return { done, stop: () => child.kill() }
}

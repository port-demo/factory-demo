// Local copies of what the stages hand over, and the code a work item changes, so both can be read on the screen.
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { workerEnv } from './claude.mjs'
import { STAGES } from './flow.mjs'

export const REPO = process.env.BYO_FACTORY_REPO || 'https://github.com/port-demo/factory-demo.git'

// Runner-side git, with no sign-ins. `work` is the root of one work item's folder.
export const git = (work, ...args) =>
  execFileSync('git', ['-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null', ...args], { env: workerEnv(work), encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })

// One file per artifact in <work>/artifacts. Returns them in line order, with where each was saved.
export function saveArtifacts(work, data) {
  const dir = join(work, 'artifacts')
  return STAGES.flatMap((stage) =>
    (data.stages[stage]?.outputs ?? []).map((output) => {
      mkdirSync(dir, { recursive: true })
      const file = join(dir, `${stage}-${output.key.replace(/[^\w-]/g, '_')}.md`)
      writeFileSync(file, `${output.value}\n`)
      return { ...output, stage, file }
    }),
  )
}

// The activity log of a work item, one entry per line, so a stage can be read after it ends or in a later run.
export function appendLog(work, entries) {
  mkdirSync(work, { recursive: true })
  appendFileSync(join(work, 'log.jsonl'), entries.map((entry) => `${JSON.stringify(entry)}\n`).join(''))
}

export function readLog(work) {
  const file = join(work, 'log.jsonl')
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8').split('\n').flatMap((line) => {
    try {
      return line ? [JSON.parse(line)] : []
    } catch {
      return []
    }
  })
}

// Where checkout() keeps the history of a worker's copy: outside the folder the worker runs in.
export const gitDir = (work, role) => join(work, '.runner', `${role}.git`)

// Whether Build has a copy on this machine, with edits that may not be published yet.
export const hasBuildCopy = (work) => existsSync(join(gitDir(work, 'build'), 'BYO_BASE')) && existsSync(join(work, 'build', 'code'))

// The work item's change. While Build has a copy on this machine it includes edits not yet published;
// otherwise it is what is on GitHub. Saved to <work>/artifacts/changes.diff.
export function changes(work, id, repo = REPO) {
  const local = gitDir(work, 'build')
  const code = join(work, 'build', 'code')
  let source
  let diff
  if (hasBuildCopy(work)) {
    const base = readFileSync(join(local, 'BYO_BASE'), 'utf8').trim()
    const at = [`--git-dir=${local}`, `--work-tree=${code}`]
    git(work, ...at, 'add', '--intent-to-add', '--all')
    diff = git(work, ...at, 'diff', '--no-ext-diff', '--no-textconv', '--ignore-submodules=all', base)
    source = `Build's working copy against ${base.replace('origin/', '')}`
  } else {
    const remote = join(work, '.runner', 'remote.git')
    mkdirSync(join(work, '.runner'), { recursive: true })
    if (!existsSync(remote)) git(work, 'clone', '--quiet', '--bare', repo, remote)
    git(work, `--git-dir=${remote}`, 'fetch', '--quiet', '--prune', 'origin', '+refs/heads/*:refs/heads/*')
    const branches = git(work, `--git-dir=${remote}`, 'branch', '--format=%(refname:short)').split('\n')
    if (!branches.includes(`factory/${id}`)) return { source: `nothing published yet: there is no factory/${id} branch`, diff: '' }
    const against = (base) => git(work, `--git-dir=${remote}`, 'diff', '--no-ext-diff', '--no-textconv', `${base}...factory/${id}`)
    let base = branches.includes(`release/${id}`) ? `release/${id}` : 'main'
    diff = against(base)
    // Once the pull request is merged the release branch holds the change too, so compare with main.
    if (!diff && base !== 'main') diff = against((base = 'main'))
    source = `factory/${id} against ${base} on GitHub`
  }
  mkdirSync(join(work, 'artifacts'), { recursive: true })
  const file = join(work, 'artifacts', 'changes.diff')
  writeFileSync(file, diff)
  return { source, diff, file }
}

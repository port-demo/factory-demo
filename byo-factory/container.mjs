// Each worker runs in its own container: its work folder, its service account token and a Claude token,
// and nothing else of this machine. No git, no gh, no Keychain, no files of yours.
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { loadCredentials } from './accounts.mjs'

export const IMAGE = process.env.BYO_FACTORY_IMAGE || 'byo-factory-worker'
// BYO_FACTORY_RUNTIME=local runs workers straight on this machine, with no isolation.
export const RUNTIME = process.env.BYO_FACTORY_RUNTIME === 'local' ? 'local' : 'container'
export const CLAUDE_TOKEN = 'claude-token'

// The arguments for `docker`. Secrets are passed by name, so they never show in the process list.
export function dockerArgs({ cwd, name, claudeArgs, uid = process.getuid(), gid = process.getgid() }) {
  // The session is kept outside the work folder, so the report turn can resume it.
  const state = join(dirname(cwd), '.state', basename(cwd))
  mkdirSync(state, { recursive: true })
  return [
    'run', '--rm', '-i', '--init', '--name', name,
    '--user', `${uid}:${gid}`, '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges', '--pids-limit', '1024',
    '-e', 'FACTORY_TOKEN', '-e', 'CLAUDE_CODE_OAUTH_TOKEN', '-e', 'HOME=/tmp', '-e', 'CLAUDE_CONFIG_DIR=/state',
    '-v', `${cwd}:/work`, '-v', `${state}:/state`, '-w', '/work',
    IMAGE, 'claude', ...claudeArgs,
  ]
}

// A token copied off a terminal often brings its line breaks with it. Says why when it cannot be one.
export function readToken(pasted) {
  const token = pasted.replace(/\s/g, '')
  if (!token) return { error: 'nothing was pasted' }
  if (!/^sk-ant-[\w-]{20,}$/.test(token)) return { error: `that is not a token: it should start with sk-ant- (got ${token.length} characters)` }
  return { token }
}

export const claudeToken = () => loadCredentials(CLAUDE_TOKEN)?.token

export const stopContainer = (name) => spawnSync('docker', ['kill', name], { stdio: 'ignore' })

const works = (...args) => {
  try {
    execFileSync('docker', args, { stdio: 'ignore', timeout: 20_000 })
    return true
  } catch {
    return false
  }
}

// What still has to be done before a worker can run, each with the command for it.
export function missing(workspace) {
  if (!works('info')) return [`Start the container machine: colima start --mount ${workspace.replace(homedir(), '$HOME')}:w`]
  // The image is built here, the first time it is needed. It takes a few minutes and needs no one.
  if (!works('image', 'inspect', IMAGE)) {
    console.log(`Building the worker image ${IMAGE} (first run only)…`)
    if (buildImage() !== 0) return ['The worker image did not build (see above). Try again: node byo-factory/factory.mjs build-image']
  }
  const todo = []
  if (!claudeToken()) todo.push('Give the workers a Claude token: run "claude setup-token", then "node byo-factory/factory.mjs claude-token"')
  return todo
}

export function buildImage() {
  const version = execFileSync('claude', ['--version'], { encoding: 'utf8' }).split(' ')[0]
  const context = new URL('./container', import.meta.url).pathname
  return spawnSync('docker', ['build', '--build-arg', `CLAUDE_VERSION=${version}`, '-t', IMAGE, context], { stdio: 'inherit' }).status
}

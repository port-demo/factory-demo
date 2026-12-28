// What a worker is actually running in, gathered from the runner and from Claude Code's own stream.
import { arch, platform, release, userInfo } from 'node:os'
import { ACCOUNTS } from './accounts.mjs'
import { BLOCKED, DROPPED } from './claude.mjs'
import { IMAGE, RUNTIME } from './container.mjs'

export const HOST = `${platform() === 'darwin' ? 'macOS' : platform()} (${release()}, ${arch()}), as user ${userInfo().username}`
export const blockedCommands = () => BLOCKED.map((rule) => rule.replace(/^Bash\((.*):\*\)$/, '$1'))

// Folds one stream event into the record for a worker.
export function track(runtime = {}, event, now = Date.now()) {
  if (event.type === 'runner') {
    return { ...runtime, pid: event.pid, cwd: event.cwd, container: event.container, state: 'running', startedAt: runtime.startedAt ?? now, endedAt: null }
  }
  if (event.type === 'system' && event.subtype === 'init') {
    return {
      ...runtime,
      version: event.claude_code_version,
      model: event.model,
      permission: event.permissionMode,
      session: event.session_id,
      servers: (event.mcp_servers ?? []).map((s) => `${s.name}: ${s.status}`),
    }
  }
  const usage = event.type === 'assistant' && event.message.usage
  if (usage) {
    return { ...runtime, context: (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0) }
  }
  if (event.type === 'result') {
    return { ...runtime, state: 'finished', endedAt: now, turns: (runtime.turns ?? 0) + (event.num_turns ?? 0), cost: event.total_cost_usd }
  }
  return runtime
}

export function elapsed(runtime, now = Date.now()) {
  if (!runtime?.startedAt) return ''
  const seconds = Math.round(((runtime.endedAt ?? now) - runtime.startedAt) / 1000)
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

// The full page for one worker, as [label, value] pairs; a lone string is a heading.
export function describe(stage, role, runtime, now = Date.now(), mode = RUNTIME) {
  const contained = mode === 'container'
  const run = runtime ?? {}
  const not = 'not started in this session'
  return [
    'WHERE IT RUNS',
    ['Machine', HOST],
    ['Kind', contained ? `its own container (${IMAGE}) in a Linux VM on your machine` : 'a child process of this runner on your machine. No container, VM or sandbox'],
    ...(contained ? [['Container', run.container ?? not]] : []),
    ['Program', `Claude Code ${run.version ?? ''} headless (claude -p)`.replace('  ', ' ')],
    ['Model', run.model ?? role.model],
    ['Folder', run.cwd ? (contained ? `${run.cwd}, seen inside as /work` : run.cwd) : not],
    'THIS RUN',
    ['State', run.state ? `${run.state}, ${elapsed(run, now)}` : not],
    ['Process', run.pid ? String(run.pid) : '-'],
    ['Session', run.session ?? '-'],
    ['Turns', run.turns ? String(run.turns) : '-'],
    ['Context', run.context ? `${run.context.toLocaleString('en-US')} tokens at the last step` : '-'],
    ['Cost', run.cost ? `$${run.cost.toFixed(2)}` : '-'],
    'WHAT IT CAN DO',
    ['Signs in as', ACCOUNTS[stage]],
    ['MCP server', run.servers?.join(', ') ?? role.server.url.split('/').pop()],
    ['Local tools', role.tools],
    ['Permissions', `${run.permission ?? 'auto'} mode: nobody is asked, risky commands are refused`],
    ...(contained
      ? [
          ['Not there', 'git, gh, ssh, the Keychain, your files and your sign-ins'],
          'WHAT IT IS GIVEN',
          ['Files', 'its own work folder, and a folder for its session'],
          ['Secrets', 'its service account token and a Claude token'],
          ['Network', 'unrestricted: it can read public sites, including the public repo'],
        ]
      : [
          ['Blocked', blockedCommands().join(', ')],
          ['Removed', `${DROPPED.join(', ')}, CLAUDE*, git and gh configuration`],
          'WHAT IS NOT ISOLATED',
          ['Files', 'it can read what your user can read, including ~/port-creds.env if it is still there'],
          ['Network', 'unrestricted'],
        ]),
  ]
}

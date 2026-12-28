// Runs one headless Claude Code session and streams what it does.
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { mcpToken } from './accounts.mjs'
import { RUNTIME, claudeToken, dockerArgs, stopContainer } from './container.mjs'
import { mcpConfig } from './roles.mjs'

// Workers reach GitHub only through Port. These take away the sign-ins they would inherit from this laptop.
export const BLOCKED = ['Bash(git:*)', 'Bash(gh:*)', 'Bash(security:*)']

export const DROPPED = ['GH_TOKEN', 'GITHUB_TOKEN', 'SSH_AUTH_SOCK']

export function workerEnv(cwd, source = process.env) {
  const env = Object.fromEntries(Object.entries(source).filter(([key]) => !key.startsWith('CLAUDE') && !DROPPED.includes(key)))
  return {
    ...env,
    GH_CONFIG_DIR: join(cwd, '.no-gh'),
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_TERMINAL_PROMPT: '0',
    GIT_SSH_COMMAND: 'false',
  }
}

const children = new Map()
export const stopAll = () =>
  children.forEach((container, child) => {
    // Killing the docker command alone can leave the container running.
    if (container) stopContainer(container)
    child.kill()
  })

export async function runClaude({ cwd, role, prompt, schema, model, tools, allowed, resume, onEvent = () => {} }) {
  mkdirSync(cwd, { recursive: true })
  // A worker could have left a link here, and writing through it would reach outside its folder.
  rmSync(join(cwd, '.factory-mcp.json'), { force: true })
  writeFileSync(join(cwd, '.factory-mcp.json'), JSON.stringify(mcpConfig(role)))
  const builtIn = tools ?? role.tools
  const args = [
    '-p', '--output-format', 'stream-json', '--verbose',
    '--model', model ?? role.model,
    '--strict-mcp-config', '--mcp-config', '.factory-mcp.json',
    '--setting-sources', 'project', '--disable-slash-commands',
    '--settings', JSON.stringify({ autoMemoryEnabled: false }),
    '--tools', builtIn,
    '--allowedTools', allowed ?? `mcp__${role.server.name}`,
  ]
  // Nobody can answer a prompt here: auto mode lets ordinary shell work through and blocks risky commands.
  if (builtIn) args.push('--permission-mode', 'auto', '--disallowedTools', BLOCKED.join(','))
  if (schema) args.push('--json-schema', JSON.stringify(schema))
  if (resume) args.push('--resume', resume)

  const contained = RUNTIME === 'container'
  const container = contained ? `byo-${role.key}-${process.pid}-${Date.now()}` : null
  // In a container the environment is only what is named on its command line; this one is for `docker` itself.
  const env = contained ? { ...process.env, CLAUDE_CODE_OAUTH_TOKEN: claudeToken() } : workerEnv(cwd)
  env.FACTORY_TOKEN = await mcpToken(role.key)
  return new Promise((resolve, reject) => {
    const child = contained
      ? spawn('docker', dockerArgs({ cwd, name: container, claudeArgs: args }), { cwd, env, stdio: ['pipe', 'pipe', 'pipe'] })
      : spawn('claude', args, { cwd, env, stdio: ['pipe', 'pipe', 'pipe'] })
    children.set(child, container)
    onEvent({ type: 'runner', pid: child.pid, cwd, container })
    let result
    let stderr = ''
    let failure
    child.stderr.on('data', (chunk) => (stderr += chunk))
    createInterface({ input: child.stdout }).on('line', (line) => {
      let event
      try {
        event = JSON.parse(line)
      } catch {
        return
      }
      if (event.type === 'system' && event.subtype === 'init') {
        const server = event.mcp_servers?.find((s) => s.name === role.server.name)
        if (server && !['connected', 'pending'].includes(server.status)) {
          failure = `${role.server.name} is ${server.status} for the ${role.key} service account`
          child.kill()
        }
      }
      if (event.type === 'result') result = event
      onEvent(event)
    })
    child.on('error', reject)
    child.on('close', (code) => {
      children.delete(child)
      if (failure) return reject(new Error(failure))
      if (!result || result.is_error) return reject(new Error(result?.result || stderr.trim() || `claude exited with ${code}`))
      resolve(result)
    })
    child.stdin.end(prompt)
  })
}

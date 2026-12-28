// One Port service account per worker. Secrets live in the macOS Keychain and are never printed.
import { execFileSync, spawnSync } from 'node:child_process'

const SERVICE = 'byo-factory'
export const ACCOUNTS = Object.fromEntries(
  ['spec', 'build', 'review'].map((role) => [role, `byo-factory-${role}@serviceaccounts.getport.io`]),
)

export function saveCredentials(account, credentials) {
  const hex = Buffer.from(JSON.stringify(credentials)).toString('hex')
  // Commands go over stdin so the secret never appears in the process list.
  const done = spawnSync('security', ['-i'], { input: `add-generic-password -U -s ${SERVICE} -a ${account} -X ${hex}\n` })
  if (done.status !== 0) throw new Error(`Could not save ${account} to the Keychain`)
}

export function loadCredentials(account) {
  try {
    return JSON.parse(execFileSync('security', ['find-generic-password', '-s', SERVICE, '-a', account, '-w'], { stdio: ['ignore', 'pipe', 'ignore'] }))
  } catch {
    return null
  }
}

export function deleteCredentials(account) {
  return spawnSync('security', ['delete-generic-password', '-s', SERVICE, '-a', account], { stdio: 'ignore' }).status === 0
}

// `security` cuts off long commands, so a long value is kept in several items.
const PIECE = 1500

export function saveLong(name, value) {
  const text = JSON.stringify(value)
  const pieces = Array.from({ length: Math.ceil(text.length / PIECE) }, (_, i) => text.slice(i * PIECE, (i + 1) * PIECE))
  pieces.forEach((piece, i) => saveCredentials(`${name}.${i}`, piece))
  saveCredentials(name, { pieces: pieces.length })
}

export function loadLong(name) {
  const head = loadCredentials(name)
  if (!head?.pieces) return null
  try {
    return JSON.parse(Array.from({ length: head.pieces }, (_, i) => loadCredentials(`${name}.${i}`)).join(''))
  } catch {
    return null
  }
}

export function deleteLong(name) {
  const head = loadCredentials(name)
  for (let i = 0; i < (head?.pieces ?? 0); i++) deleteCredentials(`${name}.${i}`)
  deleteCredentials(name)
}

const cache = new Map()
export async function mcpToken(role) {
  const cached = cache.get(role)
  if (cached && cached.until > Date.now()) return cached.token
  const credentials = loadCredentials(ACCOUNTS[role])
  if (!credentials) throw new Error(`No credentials for ${ACCOUNTS[role]}. Run: node byo-factory/setup.mjs`)
  const response = await fetch('https://mcp.port.io/v1/token', {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: credentials.clientId, client_secret: credentials.clientSecret }),
  })
  const body = await response.json()
  if (!body.access_token) throw new Error(`Port refused a token for ${ACCOUNTS[role]} (${response.status})`)
  cache.set(role, { token: body.access_token, until: Date.now() + (body.expires_in - 600) * 1000 })
  return body.access_token
}

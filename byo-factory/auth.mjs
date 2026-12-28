// Your own sign-in to Port, separate from the workers' service accounts: a browser sign-in (OAuth with PKCE).
// The refresh token is kept in the macOS Keychain, so one sign-in lasts until Port ends it or you sign out.
// Whoever holds it can approve: workers are denied `security`, but they run as you, so that is a name-based block.
import { spawn } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { deleteLong, loadLong, saveLong } from './accounts.mjs'

const ISSUER = process.env.BYO_FACTORY_ISSUER || 'https://mcp.port.io'
export const PERSON_URL = `${ISSUER}/v1`
const CALLBACK_PORT = Number(process.env.BYO_FACTORY_CALLBACK_PORT) || 47651

let tokens

const SAVED = 'person'
// Where the sign-in is kept. Tests put their own here.
export const store = { load: () => loadLong(SAVED), save: (value) => saveLong(SAVED, value), clear: () => deleteLong(SAVED) }

export const claims = (jwt) => {
  try {
    return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url'))
  } catch {
    return {}
  }
}

async function post(path, body, json) {
  const res = await fetch(`${ISSUER}${path}`, {
    method: 'POST',
    ...(json ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { body: new URLSearchParams(body) }),
  })
  const out = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error(`Port refused the sign-in (${res.status}${out.error ? `: ${out.error_description ?? out.error}` : ''})`)
    // A refusal, as opposed to Port being unreachable or busy.
    error.refused = res.status === 400 || res.status === 401
    throw error
  }
  return out
}

const keep = (out) => {
  tokens = { ...tokens, ...out, until: Date.now() + ((out.expires_in ?? 3600) - 120) * 1000 }
}

const emailOf = (out) => claims(out.id_token ?? '').email ?? claims(out.access_token ?? '').email ?? null

// Failing to save only means signing in again next time.
function remember() {
  if (!tokens.refresh_token) return
  try {
    store.save({ client_id: tokens.client_id, refresh_token: tokens.refresh_token, email: tokens.email })
  } catch {}
}

async function refresh() {
  const out = await post('/v1/token', { grant_type: 'refresh_token', refresh_token: tokens.refresh_token, client_id: tokens.client_id })
  keep(out)
  // Port may hand out a new refresh token each time.
  remember()
  return out
}

// Signs in from what was saved. Returns the email, or null if you need to sign in again.
export async function restore() {
  const saved = store.load()
  if (!saved?.refresh_token) return null
  tokens = { ...saved }
  try {
    const out = await refresh()
    return emailOf(out) ?? saved.email ?? null
  } catch (error) {
    tokens = undefined
    if (error.refused) store.clear()
    return null
  }
}

export function signOut() {
  tokens = undefined
  store.clear()
}

const openBrowser = (url) => spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' }).on('error', () => {})

// Returns the signed-in email, or null if the token does not say.
export async function signIn({ show = () => {}, open = openBrowser, timeoutMs = 180_000 } = {}) {
  const redirect = `http://127.0.0.1:${CALLBACK_PORT}/callback`
  const { client_id } = await post('/v1/register', {
    client_name: 'byo-factory', redirect_uris: [redirect], token_endpoint_auth_method: 'none',
    grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'],
  }, true)
  const verifier = randomBytes(32).toString('base64url')
  const state = randomBytes(16).toString('base64url')
  const url = `${ISSUER}/v1/authorize?${new URLSearchParams({
    response_type: 'code', client_id, redirect_uri: redirect, state, scope: 'openid profile email offline_access',
    code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', resource: PERSON_URL,
  })}`
  let server
  let timer
  const code = await new Promise((resolve, reject) => {
    server = createServer((req, res) => {
      const query = new URL(req.url, redirect).searchParams
      // Anything without the state of this sign-in is not our browser coming back.
      if (query.get('state') !== state) return res.writeHead(404).end()
      res.end(query.get('code') ? 'Signed in. You can close this tab.' : 'Sign-in was not completed.')
      query.get('code') ? resolve(query.get('code')) : reject(new Error(`Sign-in was not completed: ${query.get('error')}`))
    })
    server.on('error', (error) => reject(new Error(`Could not listen for the sign-in on port ${CALLBACK_PORT}: ${error.code}`)))
    server.listen(CALLBACK_PORT, '127.0.0.1', () => {
      show(url)
      open(url)
    })
    timer = setTimeout(() => reject(new Error('Sign-in timed out')), timeoutMs)
  }).finally(() => {
    clearTimeout(timer)
    server.close()
  })
  const out = await post('/v1/token', { grant_type: 'authorization_code', code, redirect_uri: redirect, client_id, code_verifier: verifier })
  tokens = { client_id, email: emailOf(out) }
  keep(out)
  remember()
  return tokens.email
}

export async function personToken() {
  if (!tokens) throw new Error('Not signed in')
  if (Date.now() > tokens.until) {
    if (!tokens.refresh_token) throw new Error('Your sign-in expired. Press s to sign in again')
    try {
      await refresh()
    } catch (error) {
      // Another runner may have used this refresh token first and saved the next one.
      const saved = store.load()
      if (!error.refused || !saved?.refresh_token || saved.refresh_token === tokens.refresh_token) throw error
      tokens = { ...tokens, ...saved }
      await refresh()
    }
  }
  return tokens.access_token
}

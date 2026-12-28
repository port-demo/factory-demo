#!/usr/bin/env node
// Creates the three service accounts. Reads PORT_CLIENT_ID and PORT_CLIENT_SECRET from ~/port-creds.env (or $PORT_CREDS).
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { ACCOUNTS, loadCredentials, saveCredentials } from './accounts.mjs'
import { connectAccounts } from './connect.mjs'

const API = 'https://api.port.io/v1'
const ORG = 'org_QK3lcof2fBt4yu6x'
// Shown on the stage cards of the line, so it says the work is done outside Port.
const TITLES = { spec: 'External · Spec writer', build: 'External · Builder', review: 'External · Reviewer' }

const env = Object.fromEntries(
  readFileSync(process.env.PORT_CREDS || join(homedir(), 'port-creds.env'), 'utf8')
    .split('\n')
    .map((line) => line.match(/^\s*(?:export\s+)?(\w+)\s*=\s*["']?([^"']*?)["']?\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
)

async function call(method, path, token, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  return { status: response.status, body: await response.json().catch(() => ({})) }
}

const auth = await call('POST', '/auth/access_token', null, { clientId: env.PORT_CLIENT_ID, clientSecret: env.PORT_CLIENT_SECRET })
const token = auth.body.accessToken
if (!token) throw new Error(`The credentials were refused (${auth.status})`)
const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
if (claims.orgId !== ORG) throw new Error(`These credentials are for ${claims.orgId}, not the demo org ${ORG}`)

for (const [role, account] of Object.entries(ACCOUNTS)) {
  const existing = await call('GET', `/blueprints/_user/entities/${encodeURIComponent(account)}`, token)
  if (existing.status === 200) {
    console.log(`${account}: already exists${loadCredentials(account) ? '' : ', but its secret is not in the Keychain'}`)
    continue
  }
  const created = await call('POST', '/blueprints/_user/entities', token, {
    identifier: account,
    title: TITLES[role],
    properties: { port_type: 'Service Account', port_role: 'Member', status: 'Active' },
    relations: {},
  })
  const credentials = created.body.additionalData?.credentials
  if (!credentials) throw new Error(`Creating ${account} failed (${created.status}): ${created.body.message ?? created.body.error}`)
  saveCredentials(account, credentials)
  console.log(`${account}: created, secret saved to the Keychain`)
}

// Each account has to connect its connector once before its vMCP offers the GitHub tools.
await connectAccounts()

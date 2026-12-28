// A connector's tools only show up for an identity that has connected it, even when it uses a shared token.
// Only the factory's own narrow connector is connected: the general `github` one can merge.
import { ACCOUNTS, loadCredentials } from './accounts.mjs'

export const CONNECTIONS = { spec: ['github_byo_read'], build: ['github_byo'], review: ['github_byo_read'] }
const API = 'https://api.port.io/v1'

export async function connectAccounts() {
  for (const [role, connectors] of Object.entries(CONNECTIONS)) {
    const { clientId, clientSecret } = loadCredentials(ACCOUNTS[role])
    const login = await fetch(`${API}/auth/access_token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ clientId, clientSecret }) })
    const headers = { authorization: `Bearer ${(await login.json()).accessToken}` }
    for (const id of connectors) {
      const session = await (await fetch(`${API}/mcp/oauth2/servers/${id}/session-token`, { headers })).json()
      const res = await fetch(`${API}/mcp/oauth2/authenticate?server_id=${id}&session_token=${session.sessionToken}`, { redirect: 'manual' })
      if (!res.headers.get('location')?.includes('mcpOAuthSuccess=true')) throw new Error(`Could not connect ${id} for ${role} (${res.status})`)
      console.log(`${role}: connected ${id}`)
    }
  }
}

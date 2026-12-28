// Reads Port through a worker's vMCP, so what is shown is exactly what that worker is offered.
import { mcpToken } from './accounts.mjs'
import { PERSON_URL, personToken } from './auth.mjs'

async function connect(url, token) {
  let session
  let id = 0
  const send = async (method, params, notify) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(session && { 'mcp-session-id': session }) },
      body: JSON.stringify({ jsonrpc: '2.0', method, params, ...(!notify && { id: ++id }) }),
    })
    session ??= res.headers.get('mcp-session-id')
    const text = await res.text()
    if (notify) return
    const data = text.split('\n').find((line) => line.startsWith('data:'))
    const body = JSON.parse(data ? data.slice(5) : text)
    if (body.error || !body.result) throw new Error(`Port refused ${method}: ${body.error?.message ?? res.status}`)
    return body.result
  }
  await send('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'byo-factory', version: '1' } })
  await send('notifications/initialized', {}, true)
  return send
}

const asWorker = async (role) => connect(role.server.url, await mcpToken(role.key))
const asPerson = async () => connect(PERSON_URL, await personToken())

async function call(send, name, args) {
  const result = await send('tools/call', { name, arguments: args })
  const text = result.content?.[0]?.text ?? ''
  if (result.isError) throw new Error(text.slice(0, 200))
  return result.structuredContent ?? (text.startsWith('{') ? JSON.parse(text) : text)
}

export async function listTools(role) {
  const send = await asWorker(role)
  return (await send('tools/list', {})).tools.map((tool) => tool.name)
}

export const getWorkItem = async (role, id) => call(await asWorker(role), 'get_work_item', { work_item: id })

// As the signed-in person. Port lets only a person decide.
export const decideWorkItem = async (args) => call(await asPerson(), 'decide_work_item', args)

export async function whoAmI() {
  const out = await call(await asPerson(), 'describe_user_details', {})
  return JSON.stringify(out).match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] ?? null
}

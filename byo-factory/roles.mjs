// The factory's workers. Each one is its own Claude Code session with its own model, tools, Port vMCP
// and Port service account (`key` picks the account).
const server = (name, vmcp) => ({ name, url: `https://mcp.port.io/v1/virtual-server/${vmcp}` })

export const ROLES = {
  spec: { key: 'spec', label: 'Spec writer', model: 'claude-sonnet-5-6', tools: 'Read', server: server('factory-spec', 'byo-spec') },
  build: { key: 'build', label: 'Builder', model: 'claude-sonnet-5-6', tools: 'Bash,Read,Edit,Write,Glob,Grep', server: server('factory-build', 'byo-factory-agent') },
  review: { key: 'review', label: 'Reviewer', model: 'claude-opus-5-6', tools: 'Bash,Read,Glob,Grep', server: server('factory-review', 'byo-review') },
}

export const mcpConfig = (...roles) => ({
  mcpServers: Object.fromEntries(
    roles.map((r) => [r.server.name, { type: 'http', url: r.server.url, headers: { Authorization: 'Bearer ${FACTORY_TOKEN}' } }]),
  ),
})

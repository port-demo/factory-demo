# Claude agent and environment IDs
Created 2026-12-13 through the Port workflow `create_claude_agent` in the Port org that runs the
`idea_to_production` factory line (model: claude-sonnet-5-5, Port MCP on, agent toolset on,
GitHub MCP off, no skills attached yet). The environment is shared and already existed.

shop-spec:    agent_id=agent_01WzJ2eAb2NXcgsH5cehyCjM
shop-builder: agent_id=agent_01PwaZHuH88PGaf65JbW3pz6
environment (shop-dev): environment_id=env_01TY1iaZMnUGMsGst3FTN7Zc

The Test stage runs `.github/workflows/ci.yml` through the Port `test` workflow, so there is no
test agent.

## Bug line (shop_bug), created 2026-12-21 through `create_claude_agent`
claude-sonnet-5-5, Port MCP on, agent toolset on. Only the fixer has GitHub MCP (create_pull_request).

shop-bug-triage:   agent_id=agent_01Ai6cqeUfj2A2jUnRp3XQPB
shop-bug-rca:      agent_id=agent_01Q5LhhbsAbJnVA5NNB3p4wy
shop-bug-fixer:    agent_id=agent_015YJV36fML5J7AfY21i1yKj   (GitHub MCP on, vault factory-git on the stage)
shop-bug-reviewer: agent_id=agent_01CDY6Zz2Ew3kL3z7ogK9Q91
shop-bug-verifier: agent_id=agent_01UAoLjFmiKtg8du69wgcUNq
environment: shared shop-dev (env_01TY1iaZMnUGMsGst3FTN7Zc). Playwright and Chromium are preinstalled in managed sandboxes.
The stages run as the service account acme-bug-bot@serviceaccounts.getport.io. Release is the Port workflow `release_bug`.

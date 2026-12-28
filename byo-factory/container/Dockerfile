# What a worker gets: Node and Claude Code. No git, no gh, no sign-ins.
FROM node:22-slim
ARG CLAUDE_VERSION
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates python3 && rm -rf /var/lib/apt/lists/*
RUN npm install -g @anthropic-ai/claude-code@${CLAUDE_VERSION} && npm cache clean --force
WORKDIR /work

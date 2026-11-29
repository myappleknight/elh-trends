# MCP server for the ELH Taiwan Trending Topics API (stdio, zero dependencies)
FROM node:22-alpine
WORKDIR /app
COPY mcp/package.json mcp/server.mjs ./
ENV NODE_ENV=production
# Optional: pass a key with -e ELH_TRENDS_KEY=trd_...
ENTRYPOINT ["node", "server.mjs"]

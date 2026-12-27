FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
# Build-identity, injected via --build-arg at image build time (see src/version.ts
# and the release workflow's docker-build job). ENV must live in THIS stage — it's
# the one that ships and runs; ENV set in the earlier build stage would not carry
# over across the multi-stage FROM boundary.
ARG MCP_SERVER_VERSION="0.0.0-dev"
ARG MCP_GIT_SHA="unknown"
ARG MCP_BUILD_DATE="unknown"
# NODE_ENV=production is load-bearing, not cosmetic. Express reads it once at
# startup (application.js: `process.env.NODE_ENV || 'development'`) and passes the
# result to finalhandler, which serialises `err.stack` into the response body for
# any value other than 'production'. Because express.json() is registered ahead of
# the bearer guard (deliberately, so rejected requests still produce an access
# line), a malformed body from an UNAUTHENTICATED caller reaches finalhandler
# without ever meeting the guard — and returned a full stack trace with container
# paths and dependency line offsets. Found by the security audit, 2026-08-18.
ENV NODE_ENV=production \
    MCP_SERVER_VERSION=$MCP_SERVER_VERSION \
    MCP_GIT_SHA=$MCP_GIT_SHA \
    MCP_BUILD_DATE=$MCP_BUILD_DATE
RUN addgroup -g 1001 mcp && adduser -u 1001 -G mcp -D mcp
COPY --from=build /app/package*.json /app/.npmrc ./
# --ignore-scripts skips the `prepare` hook that runs `husky` (a devDependency
# excluded by --omit=dev). Runtime install needs no install-side scripts.
# Both the server and its health check run directly under Node. Drop npm and
# npx after installation, including npm's separate copy of cross-spawn.
RUN npm ci --omit=dev --ignore-scripts \
    && npm cache clean --force \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx \
    && rm -rf /usr/local/lib/node_modules/npm
COPY --from=build /app/dist ./dist
# src/openapi/spec-loader.ts (compiled to dist/openapi/spec-loader.js) reads
# docs/dockhand-openapi.json at runtime, resolved relative to its own compiled
# location — src/openapi/describe-tool.ts (via registerTool(), src/utils/tool-helper.ts)
# derives every MCP tool's description from it at registration time (P3 Task 5). Without
# this file the server still starts and serves fine, but every tool description falls
# back to the generic default and each tool logs a startup advisory — copy it alongside
# dist/ so the real, spec-derived descriptions are what actually ships.
COPY --from=build /app/docs/dockhand-openapi.json ./docs/dockhand-openapi.json
USER mcp
EXPOSE 8080
# dist/healthcheck.js probes /health on 127.0.0.1 (not "localhost": on Alpine/musl
# it can resolve to the IPv6 loopback while the server binds IPv4, fixes #92, #84). It
# speaks HTTPS without verifying the certificate when MCP_TLS_CERT_FILE is set, which
# the busybox wget used before could not do reliably for self-signed certificates.
HEALTHCHECK --interval=30s --timeout=5s CMD ["node", "dist/healthcheck.js"]
CMD ["node", "dist/index.js"]

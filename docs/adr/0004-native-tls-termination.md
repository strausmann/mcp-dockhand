# 0004 — The server can terminate TLS itself, and fails closed on a bad TLS configuration

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** Björn Strausmann
- **Applies to:** `src/tls.ts`, `src/server.ts`, `src/healthcheck.ts`, `Dockerfile`, `docker-compose.yml`, env `MCP_TLS_CERT_FILE`, `MCP_TLS_KEY_FILE`, `MCP_TLS_MIN_VERSION`
- **Related:** 0003

## Decision

1. With both `MCP_TLS_CERT_FILE` and `MCP_TLS_KEY_FILE` set (non-empty), `/mcp` is served over HTTPS only; with neither set, plain HTTP as before.
2. A partial or invalid TLS configuration (one file only, unreadable or mismatched files, an encrypted key, `MCP_TLS_MIN_VERSION` without a pair or below `TLSv1.2`) stops the server at startup. There is no fallback to HTTP.
3. Certificates are reloaded without a restart on file change (directory watch, debounced), on `SIGHUP` and by a daily housekeeping check. An invalid new pair keeps the current certificate and logs a warning.
4. No key material is logged or returned. The startup log states the mode, subject/SAN and expiry; expiry within 14 days and a bearer token over plain HTTP on a non-loopback bind are warned about.
5. The container healthcheck probes `127.0.0.1` without certificate verification and sends no token.
6. Clients that should trust a private CA set `NODE_EXTRA_CA_CERTS` (verified with Claude Code); the server does not offer an "insecure" switch.

## Context

The server only spoke HTTP. In networks without a reverse proxy, the bearer token crossed the LAN in clear text, and a Tailscale path between LAN hosts proved unreliable for a long-lived MCP connection. The README already advised TLS at a proxy or a tunnel; deployments without either needed a native option.

## Rejected alternatives

- Reverse proxy only: no proxy exists on the hosts that need it; adds a service for one endpoint.
- Falling back to HTTP on a TLS error: silently re-exposes the token.
- Restart-to-reload: breaks long-lived MCP sessions at every certificate renewal.

## Consequences

Operators own certificate issuance and renewal; renewal tools may replace files by rename, which the directory watch handles. Leaving both variables empty keeps HTTP, so the startup `protocol` log line is the check.

## Enforced by

`tests/tls.test.ts`, `tests/tls-e2e.test.ts` (fail-closed paths, reload by file change and by SIGHUP checked on the served fingerprint, encrypted key, HTTP mode unchanged).

## Revisit when

Clients need mutual TLS, or HTTP/2 becomes necessary.

## References

PR #360.

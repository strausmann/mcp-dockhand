# MCP Dockhand

[![CI](https://github.com/strausmann/mcp-dockhand/actions/workflows/ci.yml/badge.svg)](https://github.com/strausmann/mcp-dockhand/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Docker](https://img.shields.io/badge/Docker-ghcr.io-blue)](https://github.com/strausmann/mcp-dockhand/pkgs/container/mcp-dockhand)

An MCP (Model Context Protocol) server that exposes the Dockhand API as MCP tools. Manage your entire Docker infrastructure through AI assistants.

**API coverage:** 88.7% of in-scope Dockhand endpoints (282/318) have an MCP tool — see [`docs/coverage.md`](docs/coverage.md) for the full, auto-updated breakdown by area.

[Dockhand](https://github.com/fnsys/dockhand) is a Docker management server that connects to multiple Docker hosts via Hawser agents. This MCP server provides full programmatic access to all Dockhand features.

## Features

- **280+ MCP Tools** covering the Dockhand API — see [`docs/coverage.md`](docs/coverage.md) for exact, auto-updated coverage
- **Streamable HTTP Transport** (MCP Spec 2025-03-26) for Docker container hosting
- **Session-based Auth** with auto-relogin on 401
- **SSE Support** for deploy operations (start, stop, down, restart)
- **Environment Filter** enforced on all container/stack/image/network/volume endpoints
- **Docker Ready** with multi-stage build, non-root user, and health checks

## Quick Start

### Docker (recommended)

```bash
docker run -d \
  --name mcp-dockhand \
  -p 8080:8080 \
  -e DOCKHAND_URL=https://your-dockhand-server.com \
  -e DOCKHAND_USERNAME=your-username \
  -e DOCKHAND_PASSWORD=your-password \
  ghcr.io/strausmann/mcp-dockhand:latest
```

Optionally, replace the `DOCKHAND_USERNAME`/`DOCKHAND_PASSWORD` pair with
`-e DOCKHAND_API_TOKEN=dh_your-api-token` to authenticate with a personal API
token instead — see [Authentication](#authentication).

### Docker Compose

```yaml
services:
  mcp-dockhand:
    image: ghcr.io/strausmann/mcp-dockhand:latest
    container_name: mcp-dockhand
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      - DOCKHAND_URL=https://your-dockhand-server.com
      - DOCKHAND_USERNAME=your-username
      - DOCKHAND_PASSWORD=your-password
      # Optional: use a personal API token instead of the pair above.
      #- DOCKHAND_API_TOKEN=dh_your-api-token
```

### From Source

```bash
git clone https://github.com/strausmann/mcp-dockhand.git
cd mcp-dockhand
npm install
npm run build
DOCKHAND_URL=https://your-server.com DOCKHAND_USERNAME=admin DOCKHAND_PASSWORD=secret npm start
```

(Or, in place of the credential pair, `DOCKHAND_API_TOKEN=dh_your-api-token` — see
[Authentication](#authentication).)

## Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DOCKHAND_URL` | Yes | - | Dockhand server URL |
| `DOCKHAND_USERNAME` | Yes, unless `DOCKHAND_API_TOKEN` is set | - | Dockhand username |
| `DOCKHAND_PASSWORD` | Yes, unless `DOCKHAND_API_TOKEN` is set | - | Dockhand password |
| `DOCKHAND_API_TOKEN` | No | - | Optional alternative to the username/password pair: a personal API token (`dh_…`) sent as `Authorization: Bearer`. When set, `DOCKHAND_USERNAME`/`DOCKHAND_PASSWORD` are not required. |
| `MCP_PORT` | No | `8080` | Port for the MCP server |
| `MCP_SESSION_TTL_SECONDS` | No | `1800` | Inactivity timeout before a retained MCP session is expired |
| `MCP_SESSION_CLEANUP_INTERVAL_SECONDS` | No | `300` | Interval for removing expired sessions (clamped to the session TTL) |
| `MCP_MAX_SESSIONS` | No | `0` | Maximum retained sessions; `0` keeps the existing unlimited behavior |
| `MCP_MAX_REQUEST_BODY_BYTES` | No | `104857600` (100 MB) | Maximum `/mcp` JSON request-body size in bytes. Ceiling ~512 MiB (Node's max string length — `express.json` must materialize the whole body as one string, so a larger body would fail regardless). Raise it when `load_image` needs a larger `docker save` tar — the base64 MCP payload is ~33% larger than the raw tar. A malformed, non-positive, or too-large value is ignored/capped with a startup warning. Passed through in `docker-compose.yml`, so setting it in `.env` reaches the container |
| `MCP_HOST` | No | `0.0.0.0` | Listen address. Kept as the wildcard address by default so the published Docker port (`-p 8080:8080` / `docker-compose.yml`) keeps working; see [Securing the transport](#securing-the-transport) for the recommended way to protect the endpoint instead of binding loopback-only |
| `MCP_ALLOWED_HOSTS` | No | *(unset — Host check disabled)* | Comma-separated `Host` header allowlist for `/mcp` (DNS-rebinding protection). **Opt-in**: unset means no Host check at all (pre-existing behavior, so existing deployments aren't broken by an update). Recommended once you set it up — see [Securing the transport](#securing-the-transport) |
| `MCP_ALLOWED_ORIGINS` | No | *(unset — Origin check disabled)* | Comma-separated `Origin` header allowlist for `/mcp`. Opt-in, same as above. Only enforced when a caller actually sends an `Origin` header at all (non-browser MCP clients typically don't) |
| `MCP_AUTH_TOKEN` | No | *(unset — endpoint unauthenticated)* | Shared secret required as `Authorization: Bearer <token>` on every `/mcp` request. Opt-in; recommended once the endpoint is reachable beyond your own loopback — see [Securing the transport](#securing-the-transport) |
| `MCP_TLS_CERT_FILE` | No | *(unset — plain HTTP)* | PEM certificate (a full chain is fine) to serve `/mcp` and `/health` over HTTPS. Must be set together with `MCP_TLS_KEY_FILE`; one without the other aborts startup. See [Native HTTPS](#native-https-tls) |
| `MCP_TLS_KEY_FILE` | No | *(unset — plain HTTP)* | PEM private key matching `MCP_TLS_CERT_FILE` |
| `MCP_TLS_MIN_VERSION` | No | `TLSv1.2` | Minimum TLS version, `TLSv1.2` or `TLSv1.3`. Anything else aborts startup |
| `MCP_READ_ONLY` | No | `false` | `true`/`1`/`yes` registers only read tools (no state change, no outbound network access; only the documented exceptions); `false`/`0`/`no`/empty keeps everything. Values are case-insensitive. Any other value is a startup error. See [Read-only mode and tool filter](#read-only-mode-and-tool-filter) |
| `MCP_TOOLS_ALLOW` | No | *(unset — all tools)* | Comma-separated tool names or `*` patterns; when set, only matching tools are registered. Under `MCP_READ_ONLY`, an exact name (no `*`) also re-admits that write tool |
| `MCP_TOOLS_DENY` | No | *(unset)* | Comma-separated tool names or `*` patterns that are never registered. Always wins over `MCP_TOOLS_ALLOW` |
| `LOG_LEVEL` | No | `info` | `error`, `warn`, `info` or `debug`. `debug` adds one line per Dockhand request (method, endpoint template, status, duration). For requests through the client the duration spans the full response body and a `bytes` body-size field is added; the login and self-check probes (which bootstrap the client and so can't route through it) log time-to-headers without a `bytes` field. Never a path segment or a parameter value. An unrecognised value warns and falls back to `info`. |
| `TRUSTED_PROXIES` | No | _(empty)_ | Comma-separated addresses or CIDRs allowed to set `X-Forwarded-For` / `X-Real-IP`, e.g. `10.0.0.0/8, 100.64.0.0/10`. Empty means the headers are ignored and the peer address is used. |

### Securing the transport

`/mcp` binds `0.0.0.0:8080` by default (see `MCP_HOST` above), and out of the box — with none of
`MCP_ALLOWED_HOSTS`, `MCP_ALLOWED_ORIGINS`, or `MCP_AUTH_TOKEN` set — it accepts **any** request
with **no** Host/Origin check and **no** authentication. This is the same behavior mcp-dockhand
has always had, kept as the default deliberately: enabling a check by default would reject
requests from any client that doesn't reach the server as `localhost`/`127.0.0.1` (a LAN IP, a
reverse proxy, a Docker network alias), breaking existing deployments on a routine update.

**You should turn this on** once `/mcp` is reachable beyond your own machine's loopback interface
— the server holds one Dockhand admin credential and every tool call acts with that identity, so
anyone who can open an MCP session controls Docker (container exec, host bind-mounts via
`create_container`, file read/write, stored git credentials). With no protection configured, the
server logs a `[security] WARNING` at startup as a reminder. Three independent, all-opt-in layers
are available:

1. **Host allowlist (`MCP_ALLOWED_HOSTS`).** Once set to a non-empty value, every request to
   `/mcp` — `POST`, `GET`, and `DELETE` — is rejected with `403` unless its `Host` header matches
   the allowlist. This is the primary defense against
   [DNS-rebinding](https://en.wikipedia.org/wiki/DNS_rebinding): a malicious web page cannot make
   the operator's browser reach the server under a Host value the allowlist accepts. Set it to
   however your client actually reaches the server — `localhost:8080`/`127.0.0.1:8080` for the
   documented local setup, or, if you connect directly by address rather than through
   `localhost` (including the mcp-proxy remote-server setup below), the exact `host:port` your
   client sends, e.g. `100.100.50.40:8222`. Get this wrong and every request is rejected with
   `403 Invalid Host header` — check the message, it echoes the Host value it saw.
2. **Origin allowlist (`MCP_ALLOWED_ORIGINS`).** Once set, any request that *does* send an
   `Origin` header not in the list is rejected with `403`. A missing `Origin` header always passes
   (the SDK's own MCP client and most non-browser tooling never send one), so this is only useful
   if a browser-based client talks to `/mcp` directly; the Host allowlist above is what actually
   stops DNS-rebinding.
3. **Bearer token (`MCP_AUTH_TOKEN`).** Once set, every `/mcp` request must carry
   `Authorization: Bearer <token>` or is rejected with `401`; the comparison is constant-time.
   Recommended alongside the Host allowlist for any deployment reachable from more than the
   operator's own machine.

```bash
# .env — recommended configuration once /mcp is reachable beyond loopback
MCP_ALLOWED_HOSTS=dock-mcp.internal.example.com
# or, connecting directly by address instead of a hostname:
#MCP_ALLOWED_HOSTS=100.100.50.40:8222
MCP_AUTH_TOKEN=<a long random secret, e.g. `openssl rand -hex 32`>
```

### Native HTTPS (TLS)

The server can terminate TLS itself, which is the simplest way to keep the bearer token off the
wire when there is no reverse proxy (for example a LAN client talking straight to the container).
Set both variables and the listener switches from HTTP to HTTPS; set neither and nothing changes:

```bash
MCP_TLS_CERT_FILE=/certs/tls.crt   # PEM, may contain the whole chain
MCP_TLS_KEY_FILE=/certs/tls.key    # PEM, unencrypted
#MCP_TLS_MIN_VERSION=TLSv1.3       # default TLSv1.2
```

- **Fail closed.** Only one of the two variables, an unreadable file, a malformed PEM, or a key that
  does not belong to the certificate stops the server at startup with a message naming the
  problem. It never falls back to plain HTTP.
- **Empty means off.** A variable that is set but empty (for example Compose `${MCP_TLS_CERT_FILE:-}`
  with nothing behind it) counts as *not set*: with both empty the server starts on plain HTTP.
  Check the `protocol` field of the `listening` log line, or the `bearer token over plaintext HTTP`
  warning, after changing the configuration. Setting just one of the two is an error.
- **Startup log.** The `tls` log line shows the certificate subject, SAN, expiry date and SHA-256
  fingerprint (never key material). A certificate that expires in under 14 days, or already has,
  is logged as a warning. Without TLS, a set `MCP_AUTH_TOKEN` on a non-loopback `MCP_HOST` logs
  `bearer token over plaintext HTTP`.
- **Renewal without a restart.** The directories holding the two files are watched, and `SIGHUP`
  triggers a reload too. A new, valid pair is served to *new* connections right away (existing
  connections keep the old certificate until they close). If the new pair is invalid (for
  example the certificate was replaced before its key), the previous certificate stays active
  and a `TLS reload skipped` warning is logged; the next change retries. Once a day the server
  also re-reads the files and repeats the expiry warning, which covers a certificate directory
  that was deleted and re-created (a file watch can die silently then). Mount the directory,
  not a single file, when you run in Docker, so replaced files are seen.
- **`MCP_ALLOWED_HOSTS`** still applies unchanged: list the `host:port` your clients use, and make
  sure that hostname is in the certificate's SAN, otherwise clients reject the certificate.
- **Container healthcheck.** The image's healthcheck is `node dist/healthcheck.js`. It probes
  `127.0.0.1` and, when `MCP_TLS_CERT_FILE` is set, uses HTTPS **without verifying the
  certificate**, so a self-signed or internal-CA certificate does not make the container
  `unhealthy`. This is limited to the loopback probe inside the container. The probe always
  targets `127.0.0.1` (only the port follows `MCP_PORT`): with `MCP_HOST` bound to one specific
  non-loopback address, it cannot reach the server and the container reports `unhealthy`; keep
  the default `0.0.0.0` bind in the container and restrict exposure through the published port.

#### Example: self-signed certificate or internal CA

A throwaway self-signed certificate (a name or address clients will use must be in the SAN):

```bash
mkdir -p certs && openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \
  -keyout certs/tls.key -out certs/tls.crt -days 365 \
  -subj "/CN=dock-mcp.internal.example.com" \
  -addext "subjectAltName=DNS:dock-mcp.internal.example.com,IP:192.0.2.10"
chmod 600 certs/tls.key
```

For anything long-lived, prefer a small internal CA, so clients trust one CA file instead of one
certificate per server and renewals need no client change:

```bash
# once: the CA
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 3650 \
  -keyout ca.key -out ca.pem -subj "/CN=Internal CA"
# per server: key + CSR, signed by the CA
openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \
  -keyout certs/tls.key -out server.csr -subj "/CN=dock-mcp.internal.example.com"
openssl x509 -req -in server.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 365 \
  -extfile <(printf 'subjectAltName=DNS:dock-mcp.internal.example.com,IP:192.0.2.10') \
  -out certs/tls.crt
```

Docker Compose: mount the directory read-only and set the two variables (see the commented
lines in `docker-compose.yml`):

```yaml
    environment:
      - MCP_TLS_CERT_FILE=/certs/tls.crt
      - MCP_TLS_KEY_FILE=/certs/tls.key
    volumes:
      - ./certs:/certs:ro
```

The key must be readable by the container user (uid `1001`). After renewing, replace the files
in place (or `docker kill -s HUP mcp-dockhand` to reload immediately).

### Read-only mode and tool filter

By default every tool is registered, and what a client may do is decided only by the Dockhand
account the server logs in with (on Dockhand's Free Edition every user is an administrator).
Three variables narrow the tool set at startup. Filtered tools are **not registered**, so the
client never sees them (which also saves the tokens their descriptions would use) and nothing
has to be rejected at call time.

- `MCP_READ_ONLY=true` (case-insensitive: `true`/`1`/`yes`) registers only read tools: no
  state change in Dockhand or on the Docker host and no outbound network access (registries,
  CDNs, GitHub, git remotes, backup repositories), even when the remote side is only read. A
  tool is read-only when its Dockhand endpoint is a `GET` without a side effect, when it is a
  local diagnostic tool (except `check_for_update` and `validate_config`), or when it is one
  of three `POST` tools that only validate (`validate_stack_env`, `validate_stack_path`,
  `check_stack_path_change`). Anything unclassified counts as write. See
  [ADR-0003](docs/adr/0003-tool-read-write-classification.md). Tools you might expect to be
  read-only but that are **write** under this mode:
  - `test_*` (real notifications; LDAP, registry, git and secret-provider connections),
    `scan_image`, `scan_stacks`, `scan_all_vulnerabilities`, `check_container_updates`;
  - webhook GETs `trigger_git_webhook`, `get_git_stack_webhook`, `get_git_webhook` (they
    deploy);
  - volume browsing `browse_volume`, `export_volume`, `get_volume_file_content` (start a
    helper container on the Docker host);
  - container inspection that execs in the container: `list_container_files`,
    `get_container_top`, `get_container_shells`, `get_container_file_content`;
  - backup probes `probe_backup_stack_dir`, `preview_backup_restore` (helper containers,
    restic) and snapshot browsing `list_backup_snapshots`, `browse_backup_snapshot`,
    `download_backup_snapshot_file`, `dump_backup_snapshot_file`,
    `get_backup_snapshot_metadata`, `diff_backup_snapshots` (restic against the backup
    repository with stored credentials, restic cache on disk);
  - registry queries `get_registry_catalog`, `get_registry_tags`, `get_registry_tag_info`,
    `search_registry` (private registries with stored credentials);
  - `list_templates` (fetches the template source URLs), `get_container_version_notes`
    (GitHub/forge release notes), `get_selfhst_icon`, `get_selfhst_icon_manifest` and
    `batch_get_selfhst_icons` (CDN fetch, icon cache write);
  - git: `list_git_remote_branches` (`git ls-remote` to a caller-chosen URL with a stored
    credential) and `get_git_repository_sync_status` (`git fetch`);
  - `get_scanner_settings` (runs the scanner images as containers to read their versions),
    `get_oidc_login_url` (fetches the IdP discovery document, sets a login-state cookie);
  - `validate_stack_compose` (a compose file can pull in remote `include:` resources);
  - the meta tools `check_for_update` (calls api.github.com) and `validate_config` (a real
    `POST /api/auth/login`, which creates a session and writes an audit entry).

  `self_check` stays available but skips its per-environment connection test
  (`POST /api/environments/{id}/test`); each environment is then reported with
  `tested: false` and a `skipReason`. It also skips its login probe: `authValid` then says
  whether the server's existing session or token could list the environments, and the
  result carries `authCheck: "session"` (`"login-probe"` outside read-only mode). Outside
  read-only mode it still runs both, so there it is annotated and reported
  (`get_tool_manifest`) as `write`.

  The only side effects accepted under read-only mode: lazy one-time initialisation that every
  Dockhand install already does and that carries no data (creating the icon, stacks and
  git-repos directories on first use, e.g. by `get_container_icon`, `get_stack_icon`,
  `get_git_stack_env_files`, `get_stack_delete_preview`; the one-time backup instance id set
  by `get_backup_instance_id`), and what every MCP call involves regardless of tool (the
  server's own login at startup and after a 401, the bearer token's `lastUsed` update).
- `MCP_TOOLS_ALLOW` and `MCP_TOOLS_DENY` take comma-separated entries. An entry is an exact tool
  name or a pattern where `*` matches any characters, including none, any number of times and in
  any position (`get_*`, `*_stack`, `*env*`; a bare `*` means every tool). Matching covers the
  whole name and is case-sensitive; no other glob or regex syntax is interpreted. Whitespace
  around entries is trimmed and empty entries are ignored.

Evaluation, once at startup:

1. Start from all tools, or from the read tools only when `MCP_READ_ONLY` is set.
2. Under `MCP_READ_ONLY`, add every **exact** `MCP_TOOLS_ALLOW` name. Patterns never re-admit a
   write tool, so a wildcard cannot widen a read-only server by accident.
3. If `MCP_TOOLS_ALLOW` is set, keep only the matching tools.
4. Remove everything that matches `MCP_TOOLS_DENY`. Deny always wins.

The server refuses to start (and does not fall back to registering everything) when
`MCP_READ_ONLY` has an unrecognised value, when an `MCP_TOOLS_ALLOW` or `MCP_TOOLS_DENY` entry
matches no tool (a typo would otherwise leave a tool exposed), or when nothing would be left.
The resulting counts are logged at startup and reported as `toolPolicy` by `get_server_info`
and `self_check`. A variable that looks like one of the three but is not spelled exactly
(`MCP_READONLY`, `mcp_read_only`) is ignored, and startup logs a warning naming it.

```bash
# Only tools that change nothing
MCP_READ_ONLY=true

# All read tools plus the vulnerability scan. ALLOW is a whitelist, so `*` keeps the
# read tools and the exact name `scan_image` re-admits that one write tool
MCP_READ_ONLY=true
MCP_TOOLS_ALLOW=*,scan_image

# Everything except the backup tools
MCP_TOOLS_DENY=*_backup_*
```

The exact tool names, and which of them `MCP_READ_ONLY` keeps, are listed in
[docs/tools.md](docs/tools.md); a running server answers the same question through
`get_tool_manifest`.

**This filter adds to your other controls and replaces none of them.** Dockhand's own RBAC,
`MCP_AUTH_TOKEN` and `DOCKHAND_API_TOKEN` (or the username/password pair) keep working exactly
as before: the filter only decides which tools are registered, not who may call `/mcp` and not
what the Dockhand account behind the server is allowed to do. It also does not hide sensitive
**read** tools (for example `dump_backup_snapshot_file`); list those in `MCP_TOOLS_DENY` if needed.

## Securing the server with CrowdSec

The server writes an nginx-format access line to **stdout** for every request,
including the ones it rejects, while the structured application log goes to
**stderr**. CrowdSec parses the access lines with its stock collections — no custom
parser required.

Add an acquisition file on the host running your CrowdSec agent:

```yaml
source: docker
container_name:
  - mcp-dockhand
labels:
  type: docker
  program: nginx-mcp
```

**Both labels are required, and neither fails loudly if you forget it.**
`type: docker` enables `crowdsecurity/docker-logs`, which unwraps Docker's JSON
envelope. `program: nginx-mcp` enables `crowdsecurity/nginx-logs`, which matches on
`program` starting with `nginx` — the `-mcp` suffix keeps this source distinguishable
from your other nginx sources. With one label missing the chain simply produces
nothing, and nothing reports it.

Once wired up, the stock scenarios apply:

| Scenario | What it means here |
|---|---|
| `LePresidente/http-generic-401-bf` | Repeated `401` on `/mcp` — someone is guessing `MCP_AUTH_TOKEN` |
| `crowdsecurity/http-dos-swithcing-ua` | Request floods with rotating user agents |

A `403` is worth watching too: it means a request failed the `MCP_ALLOWED_HOSTS` or
`MCP_ALLOWED_ORIGINS` check, which is what a DNS-rebinding attempt looks like from
here.

> **The stock 401 scenario only counts `POST`.** Its filter is
> `evt.Parsed.verb == 'POST'` — one literal, not a list. This server serves `POST`, `GET`
> and `DELETE` on `/mcp`, and the bearer check runs ahead of all three, so a wrong token
> on `GET /mcp` or `DELETE /mcp` returns `401` exactly like `POST` does — and
> `LePresidente/http-generic-401-bf` never counts those. Someone guessing
> `MCP_AUTH_TOKEN` over `GET /mcp` is invisible to it.
>
> This is a property of the upstream scenario, shared with every nginx deployment that
> uses it — not something this server's log format can fix. To close it, add a local
> scenario that drops the `verb` filter, or matches the three methods this server
> answers on. Until then, treat the row above as "repeated `401` on **`POST`** `/mcp`".

> **Set `TRUSTED_PROXIES` before you enable this.**
> Behind a reverse proxy every request arrives from the proxy's address. Without
> `TRUSTED_PROXIES` that address is what gets logged — so the first ban CrowdSec
> issues takes out the proxy, and with it every user behind it. Set it to the
> address or subnet your proxy talks from.
>
> The setting is equally deliberate in the other direction: the forwarding headers
> are only honoured from a peer on that list. Trusting them unconditionally would let
> any direct caller name an arbitrary third party and have them banned.

**One expected side effect:** the structured JSON lines share the container's log
stream and carry the same `program` label, so they fail the nginx pattern and count
as `unparsed` in `cscli metrics`. That is noise, not a fault — no alert, no decision.

## MCP Client Configuration

### Claude Desktop / Claude Code

Add to your MCP settings:

```json
{
  "mcpServers": {
    "dockhand": {
      "url": "http://localhost:8080/mcp"
    }
  }
}
```

> **If the server enforces a bearer token** (`MCP_AUTH_TOKEN` set — see
> [Securing the transport](#securing-the-transport)), the client must send it as an
> `Authorization` header, or every request is rejected with `401`. In Claude Code's
> `.mcp.json`, add a `headers` block — reference an environment variable so the token
> never lives in the (often version-controlled) config file:
>
> ```json
> {
>   "mcpServers": {
>     "dockhand": {
>       "type": "http",
>       "url": "http://your-server:8080/mcp",
>       "headers": { "Authorization": "Bearer ${DOCKHAND_MCP_TOKEN}" }
>     }
>   }
> }
> ```
>
> **Send the token only over an encrypted transport.** A bearer over plain `http://` on a
> shared network can be sniffed — enable [native HTTPS](#native-https-tls), terminate TLS at a
> reverse proxy, or reach the server over a WireGuard/Tailscale/VPN link (the app-layer HTTP is
> then encrypted by the tunnel).
>
> **With native HTTPS and a self-signed or internal-CA certificate**, use an `https://` URL and
> start Claude Code with `NODE_EXTRA_CA_CERTS` pointing at the CA file (or, for a self-signed
> server certificate, the certificate itself). Without it Claude Code cannot verify the server
> and the connection fails:
>
> ```json
> {
>   "mcpServers": {
>     "dockhand": {
>       "type": "http",
>       "url": "https://dock-mcp.internal.example.com:8080/mcp",
>       "headers": { "Authorization": "Bearer ${DOCKHAND_MCP_TOKEN}" }
>     }
>   }
> }
> ```
>
> ```bash
> NODE_EXTRA_CA_CERTS=/path/to/ca.pem claude
> ```
>
> The variable is read by the Node/Claude Code process **at startup**, so it must be in the
> environment `claude` is launched from (not set afterwards from inside a session). Verified
> against Claude Code 2.1.335: the same `https://` self-signed server reports `failed` without
> the variable and `connected` with it. It is additive: the system trust store stays in use.
>
> Export `DOCKHAND_MCP_TOKEN` in the environment Claude Code is launched from (e.g. from a
> gitignored `.env` you `source` before starting). The `Host`/`host:port` you connect to
> must also be in the server's `MCP_ALLOWED_HOSTS` if that allowlist is set. For **Claude
> Desktop** (native config has no `headers` field), pass the token through the mcp-proxy
> workaround below — mcp-proxy forwards an `Authorization` header via its own
> environment/args.

#### Claude Desktop with a remote server (mcp-proxy)

Claude Desktop can fail to connect to a **remote** mcp-dockhand server (not
`localhost`) using the native `"url"` config above, even though the endpoint
itself is reachable. The symptom is a generic `"not a valid MCP server"` error
in Claude Desktop, while a plain browser/`curl` request to the same URL
correctly returns `{"error":"Invalid or missing session ID"}`. This is a known
limitation of Claude Desktop with remote Streamable HTTP servers, not a
mcp-dockhand bug.

**Workaround:** wrap the connection with
[mcp-proxy](https://github.com/sparfenyuk/mcp-proxy), which translates
Streamable HTTP to stdio — a transport Claude Desktop handles reliably:

```json
{
  "mcpServers": {
    "dockhand": {
      "command": "/path/to/mcp-proxy",
      "args": ["--transport", "streamablehttp", "http://your-server:8080/mcp"]
    }
  }
}
```

All tools load and work correctly through the proxy. Thanks to
[@deadrubberboy](https://github.com/deadrubberboy) for reporting this and
sharing the workaround ([#90](https://github.com/strausmann/mcp-dockhand/issues/90)).

## Tool Reference

### Containers (27 tools)

| Tool | Description |
|------|-------------|
| `list_containers` | List all containers in an environment |
| `get_container` | Get container details |
| `inspect_container` | Docker inspect (full details) |
| `get_container_logs` | Get container logs |
| `get_container_stats` | Get resource usage stats |
| `get_container_top` | Get running processes |
| `start_container` | Start a container |
| `stop_container` | Stop a container |
| `restart_container` | Restart a container |
| `pause_container` | Pause a container |
| `unpause_container` | Unpause a container |
| `rename_container` | Rename a container |
| `update_container` | Update container settings |
| `create_container` | Create a new container |
| `get_container_shells` | List available shells |
| `exec_container` | Create a terminal exec session (execId + WS connectionInfo); does NOT run a one-shot command or return output — no such endpoint exists in the Dockhand API |
| `list_container_files` | Browse files inside container |
| `get_container_file_content` | Read file from container |
| `create_container_file` | Create an empty file or directory in container (no content — use `write_container_file_content` for that) |
| `delete_container_file` | Delete file in container |
| `rename_container_file` | Rename file in container |
| `chmod_container_file` | Change file permissions |
| `check_container_updates` | Check for image updates |
| `get_pending_updates` | Get pending updates |
| `batch_update_containers` | Batch update containers |
| `execute_batch` | Run a bulk lifecycle operation (start/stop/restart/remove/etc.) across containers, images, volumes, networks, or stacks |
| `get_container_sizes` | Get container disk sizes |
| `get_containers_stats` | Get aggregated stats |

### Stacks (21 tools)

| Tool | Description |
|------|-------------|
| `list_stacks` | List all stacks |
| `get_stack` | Get stack details |
| `create_stack` | Create and optionally deploy a stack |
| `start_stack` | Start a stack (compose up) |
| `stop_stack` | Stop a stack (compose stop) |
| `restart_stack` | Restart a stack |
| `down_stack` | Take down a stack (compose down) |
| `delete_stack` | Delete a stack |
| `get_stack_compose` | Read compose file |
| `update_stack_compose` | Update compose file |
| `get_stack_env` | Read environment variables |
| `update_stack_env` | Update environment variables (**merge** by default — safe for partial updates; use `mode="replace"` to overwrite all) |
| `get_stack_env_raw` | Read raw .env file |
| `validate_stack_env` | Validate env variables |
| `scan_stacks` | Scan filesystem for stacks |
| `adopt_stack` | Adopt an untracked stack |
| `relocate_stack` | Move stack to new path |
| `get_stack_sources` | Get stack sources |
| `get_stack_base_path` | Get base path |
| `get_stack_path_hints` | Get path suggestions |
| `validate_stack_path` | Validate a stack path |

### Images (9 tools)

| Tool | Description |
|------|-------------|
| `list_images` | List all images |
| `get_image` | Get image details |
| `get_image_history` | Get image layer history |
| `tag_image` | Tag an image |
| `remove_image` | Remove an image |
| `pull_image` | Pull an image |
| `push_image` | Push an image |
| `scan_image` | Vulnerability scan (Trivy/Grype) |
| `export_image` | Export image as tarball |

### Environments (21 tools)

| Tool | Description |
|------|-------------|
| `list_environments` | List all environments |
| `get_environment` | Get environment details |
| `create_environment` | Create an environment |
| `update_environment` | Update an environment |
| `delete_environment` | Delete an environment |
| `test_environment` | Test connection |
| `test_environment_connection` | Test without saving |
| `detect_docker_socket` | Auto-detect socket |
| `get_environment_timezone` | Get timezone |
| `set_environment_timezone` | Set timezone |
| `get_environment_update_check` | Get update-check settings |
| `set_environment_update_check` | Set update-check settings |
| `get_environment_image_prune` | Get image prune settings |
| `set_environment_image_prune` | Set image prune settings |
| `get_environment_build_cache_prune` | Get build-cache prune schedule |
| `set_environment_build_cache_prune` | Set build-cache prune schedule (replaces the whole schedule; omitted fields reset to defaults) |
| `trigger_environment_build_cache_prune` | Prune the build cache now |
| `list_environment_notifications` | List notifications |
| `create_environment_notification` | Create notification |
| `get_environment_notification` | Get notification |
| `delete_environment_notification` | Delete notification |

### Networks (7 tools)

| Tool | Description |
|------|-------------|
| `list_networks` | List all networks |
| `get_network` | Get network details |
| `inspect_network` | Inspect network |
| `create_network` | Create a network |
| `remove_network` | Remove a network |
| `connect_container_to_network` | Connect container |
| `disconnect_container_from_network` | Disconnect container |

### Volumes (9 tools)

| Tool | Description |
|------|-------------|
| `list_volumes` | List all volumes |
| `get_volume` | Get volume details |
| `inspect_volume` | Inspect volume |
| `browse_volume` | Browse files in volume |
| `get_volume_file_content` | Read file from volume |
| `release_volume_browse` | Release browse session |
| `clone_volume` | Clone a volume |
| `export_volume` | Export volume |
| `remove_volume` | Remove volume (destructive) |

### Git Stacks (18 tools)

| Tool | Description |
|------|-------------|
| `list_git_stacks` | List Git-based stacks |
| `get_git_stack` | Get Git stack details |
| `deploy_git_stack` | Deploy a Git stack (SSE) |
| `sync_git_stack` | Sync with remote repo |
| `test_git_stack` | Test Git connection |
| `get_git_stack_env_files` | Get env files |
| `trigger_git_webhook` | Trigger webhook |
| `get_git_stack_webhook` | Deprecated: same trigger as `trigger_git_webhook`, without a secret; not a read |
| `get_git_webhook` | Deprecated name: triggers the repository webhook (deploys on a matching secret); not a read |
| `list_git_credentials` | List Git credentials |
| `create_git_credential` | Create Git credential |
| `get_git_credential` | Get credential details |
| `update_git_credential` | Update credential |
| `delete_git_credential` | Delete credential |
| `list_git_repositories` | List Git repositories |
| `create_git_repository` | Create repository config |
| `attach_stack_to_git` | Convert a local stack to a Git stack (optionally deploy right away) |
| `detach_git_stack` | Convert a Git stack back to a local stack; deletes the Git stack record, its sync schedule and checkout |

### Dashboard & Activity (8 tools)

| Tool | Description |
|------|-------------|
| `get_dashboard_stats` | Get dashboard statistics |
| `get_dashboard_preferences` | Get display preferences |
| `set_dashboard_preferences` | Set display preferences |
| `get_activity_feed` | Get activity feed |
| `get_container_activity` | Container activity |
| `get_activity_events` | Activity events |
| `get_activity_stats` | Activity statistics |
| `get_merged_logs` | Merged logs from containers |

### Auth & Hawser (12 tools)

| Tool | Description |
|------|-------------|
| `get_auth_session` | Check session status |
| `get_auth_providers` | List auth providers |
| `get_auth_settings` | Get auth settings |
| `create_oidc_provider` | Create OIDC provider |
| `get_oidc_provider` | Get OIDC provider |
| `test_oidc_provider` | Test OIDC provider |
| `create_ldap_provider` | Create LDAP provider |
| `get_ldap_provider` | Get LDAP provider |
| `test_ldap_provider` | Test LDAP provider |
| `list_hawser_tokens` | List Hawser tokens |
| `create_hawser_token` | Create Hawser token |
| `revoke_hawser_token` | Revoke Hawser token |

### Audit (4 tools)

| Tool | Description |
|------|-------------|
| `get_audit_log` | Get audit log |
| `get_audit_events` | Get audit event types |
| `get_audit_users` | Audit data by user |
| `export_audit_log` | Export audit log |

### Notifications (8 tools)

| Tool | Description |
|------|-------------|
| `list_notifications` | List notifications |
| `create_notification` | Create notification |
| `get_notification` | Get notification |
| `update_notification` | Update notification |
| `delete_notification` | Delete notification |
| `test_notification` | Test notification |
| `test_notification_config` | Test without saving |
| `trigger_test_notification` | Trigger a real test event for a given event type + payload |

### Registries (10 tools)

| Tool | Description |
|------|-------------|
| `list_registries` | List registries |
| `create_registry` | Add registry |
| `get_registry` | Get registry details |
| `update_registry` | Update registry |
| `delete_registry` | Delete registry |
| `set_default_registry` | Set as default |
| `search_registry` | Search registry |
| `get_registry_catalog` | Get catalog |
| `get_registry_image` | Get image from registry |
| `get_registry_tags` | Get image tags |

### System & Settings (23 tools)

| Tool | Description |
|------|-------------|
| `health_check` | Server health |
| `health_check_database` | Database health |
| `get_host_info` | Host information |
| `get_system_info` | System information |
| `get_system_disk` | Disk usage |
| `list_system_files` | List system files |
| `get_system_file_content` | Read system file |
| `get_changelog` | Changelog |
| `get_dependencies` | Dependencies |
| `get_general_settings` | General settings |
| `update_general_settings` | Update settings |
| `get_theme_settings` | Theme settings |
| `update_theme_settings` | Update theme |
| `get_scanner_settings` | Scanner settings |
| `update_scanner_settings` | Update scanner |
| `get_license` | License info |
| `activate_license` | Activate license by name and key |
| `get_prometheus_metrics` | Prometheus metrics |
| `prune_all` | Prune all resources |
| `prune_build_cache` | Prune the Docker build cache (all or dangling, optional age filter and reserved space) |
| `get_exposure_status` | Whether the instance is exposed without auth and with a writable Docker socket |
| `get_pinned_digest_report` | Whether a moved digest on a pinned image is reported |
| `set_pinned_digest_report` | Turn that report on or off |

### Users, Roles & Preferences (23 tools)

| Tool | Description |
|------|-------------|
| `list_users` | List users |
| `create_user` | Create user |
| `get_user` | Get user details |
| `update_user` | Update user |
| `delete_user` | Delete user |
| `get_user_mfa_status` | MFA status |
| `enable_user_mfa` | Enable MFA |
| `disable_user_mfa` | Disable MFA |
| `get_user_roles` | Get user roles |
| `add_user_role` | Assign one role to a user (no bulk-replace) |
| `remove_user_role` | Unassign one role from a user |
| `list_roles` | List roles |
| `create_role` | Create role with name + permissions object |
| `get_role` | Get role |
| `update_role` | Update role |
| `delete_role` | Delete role |
| `get_profile` | Get own profile |
| `update_profile` | Update own profile |
| `get_favorites` | Get favorites |
| `set_favorites` | Set favorites |
| `list_config_sets` | List config sets |
| `get_language_preference` | Interface language (null = follow the browser) |
| `set_language_preference` | Set the interface language, or null |

### Schedules (11 tools)

| Tool | Description |
|------|-------------|
| `list_schedules` | List schedules |
| `get_schedule_settings` | Get settings |
| `update_schedule_settings` | Update settings |
| `get_schedule_executions` | Execution history |
| `get_schedule_execution` | Execution details |
| `get_schedule` | Get schedule |
| `run_schedule_now` | Run immediately |
| `toggle_schedule` | Enable/disable |
| `toggle_system_schedule` | Toggle system schedule |
| `get_container_start_stop_schedule` | A container's daily/cron start and stop times |
| `set_container_start_stop_schedule` | Set both times (null for none; both null deletes) |

### Auto-Update (3 tools)

| Tool | Description |
|------|-------------|
| `get_auto_update_settings` | Get all auto-update settings |
| `get_container_auto_update` | Get container auto-update |
| `set_container_auto_update` | Set auto-update policy |

### Self-help / meta tools (6 tools)

Diagnostics for **this MCP server itself**, distinct from the Dockhand API tools above —
useful for a client or operator asking "is *this server* healthy and correctly configured?"
rather than "is Dockhand healthy?". None of these six take any input arguments, and none of
them wrap a single Dockhand endpoint the way the tables above do (`get_tool_manifest` and
`get_runtime_stats` call no Dockhand endpoint at all) — see `src/tools/meta.ts`.

| Tool | Description |
|------|-------------|
| `get_server_info` | This server's own version, git SHA, build date, uptime, MCP protocol version, the Dockhand URL/server version it's connected to, and the active tool policy (`toolPolicy`: read-only flag, allow/deny patterns, registered/total counts, `readmittedWriteTools`) |
| `check_for_update` | Compares this server's running version against the latest GitHub release (TTL-cached) |
| `get_tool_manifest` | Lists all tools, each with its Dockhand `{method, path}`, `mode` (`read`/`write`) and a `registered` flag under the active policy, plus `registeredCount` and the pinned Dockhand OpenAPI commit/version this server's tools were generated against |
| `self_check` | End-to-end diagnostic: Dockhand reachability, credential validity, and a live, per-environment reachability check (`POST /api/environments/{id}/test`, run in parallel with a 5s per-environment timeout) plus Hawser-agent-connected status, in one call. Under `MCP_READ_ONLY` the per-environment test is skipped (`tested: false`, `skipReason`) |
| `validate_config` | Checks that `DOCKHAND_URL` and a complete credential set are present — `DOCKHAND_API_TOKEN`, or `DOCKHAND_USERNAME` + `DOCKHAND_PASSWORD` — and that they authenticate successfully |
| `get_runtime_stats` | In-process counters for this server: total/per-tool call and error counts, uptime, and the last error's tool/message/timestamp |

**Notes:**

- `check_for_update` needs outbound network access to `api.github.com` (GitHub's releases
  API) — it will degrade to `updateAvailable: null` rather than fail if that's unreachable.
- **No meta tool exposes any secret value.** `validate_config` reports only whether the
  required env vars are *present* (booleans) and whether they *authenticate* (a boolean +
  the raw HTTP status code, e.g. `200`/`401`) — never the credential values themselves.
  `self_check` reports auth validity the same way. `get_runtime_stats`' `lastError` carries
  only a tool name, an error message, and a timestamp — never call arguments or response
  payloads. **That error message is not fully opaque, though:** for a failed Dockhand API
  call it can embed a slice of the upstream HTTP status and response body (via
  `DockhandClient`'s own `Dockhand API error: ... returned <status>: <body>` message), and
  it is echoed to whichever MCP client next calls `get_runtime_stats` — not necessarily the
  one that hit the original error. It never includes request bodies or credential values,
  and it is truncated to 500 characters (with an ellipsis marker) before being stored, so an
  oversized upstream response is never echoed wholesale.

## Important Notes

### update_stack_env — Merge vs Replace Semantics

The Dockhand REST endpoint `PUT /api/stacks/{name}/env` has **replace-semantics**: submitting a partial list of variables silently deletes all other variables from the stack. A single-variable update would wipe everything else.

To prevent accidental data loss, this MCP tool defaults to **merge mode**:

1. It fetches the current variable list via `GET /api/stacks/{name}/env`.
2. It merges the incoming variables by key (new values overwrite existing ones on key collision).
3. It writes the full combined list back via `PUT`.

```
# Safe partial update — only MY_VAR changes, all others preserved
update_stack_env(environmentId=1, name="my-stack", variables=[{key: "MY_VAR", value: "new"}])

# Explicit full replacement — all other variables are deleted
update_stack_env(environmentId=1, name="my-stack", variables=[...], mode="replace")
```

Use `mode="replace"` only when you intentionally want to replace the entire variable set.

### Environment ID is Required

Most Docker resource endpoints (containers, stacks, images, networks, volumes) require an `environmentId` parameter. This maps to the `?env=<id>` query parameter in the Dockhand API. Without it, endpoints return empty arrays.

### SSE Responses

Deploy operations (start, stop, down, restart, compose update with restart) return Server-Sent Events. The MCP server automatically parses these and returns the final result.

### Authentication

The server normally authenticates with `DOCKHAND_USERNAME` + `DOCKHAND_PASSWORD`
and a session cookie. It automatically:
- Logs in on first request
- Stores the session cookie in memory
- Re-authenticates on 401 responses
- Handles session timeout (24h)

Optionally, set `DOCKHAND_API_TOKEN` to a personal API token instead — create one
on your Dockhand **profile page, under API tokens** (Dockhand v1.0.26+; bearer auth
did not work with an enterprise license in v1.0.25). The token acts as the user who
created it, with that user's roles. Every request
then carries `Authorization: Bearer <token>`: no login round-trip, no session
cookie to expire, and no re-login on 401. The token also works against an account
with MFA enabled, where the session login above cannot complete a TOTP challenge
non-interactively.

When `DOCKHAND_API_TOKEN` is set it is used and the username/password pair is
ignored (a warning is logged when both are set), so the pair is not required
alongside it. With neither the token nor a complete credential pair, the server exits
at startup rather than failing every tool call later. The same happens for a token
that is not `dh_…` base64url text (for example one with a line break from copy/paste);
the error names the variable, never its value.

A rejected token is not retried: Dockhand puts an IP into a 5-minute cooldown (HTTP
429) after 15 failed bearer attempts per minute, which would hit every client behind
the same address. A revoked or expired token therefore fails fast with an error that
names `DOCKHAND_API_TOKEN`.

**Limitations in token mode.** Some Dockhand endpoints read only the session cookie
(`validateSession`) or refuse bearer auth on purpose, so these tools do not work with
`DOCKHAND_API_TOKEN` (their descriptions say so too):

| Tool(s) | Behaviour with a token |
|---------|------------------------|
| `get_auth_session` | Reports `authenticated: false` (HTTP 200) |
| `get_profile`, `update_profile`, `get_profile_preferences`, `update_profile_preferences` | 401 |
| `add_user_role`, `remove_user_role`, `clear_user_roles` | 403 |
| `enable_user_mfa`, `disable_user_mfa` | 403 |
| `test_oidc_provider` | 403 |
| `create_auth_token`, `revoke_auth_token` | 403 by design: a leaked token cannot mint or revoke tokens |
| `get_navigation_settings` / `update_navigation_settings` | Global scope (the default) works; per-user values are missing (`user: null`) and `scope=user` fails with 401 |

Use the username/password pair for these, or the Dockhand UI.

### Troubleshooting

Start with `LOG_LEVEL=debug`. Every Dockhand request then appears with its endpoint,
status code and duration, and every line of a single call shares one
`call` identifier — `grep` for it to get the whole sequence. The `req` identifier
ties those lines back to the access line that started them, and `sid` covers
everything one client did across its whole session. For requests through the client, `ms` is the full request
duration — it spans the response body being read, not just the time until the
response headers arrived, so it reflects what a slow or stalled streamed
response (e.g. a deploy's SSE output) actually cost — and `bytes` is the size of the
body that was actually read. (The login and self-check probes bootstrap the client and can't route through it, so their lines log time-to-headers without a `bytes` field.) A failed Dockhand request additionally logs a
`warn` line carrying `errType` — the exception name (e.g. `TimeoutError`, `TypeError`),
a bounded vocabulary rather than free text — so you can filter failures by error
type. That warn line fires both when the request itself failed before any
response arrived, and when a response body's read failed partway through (e.g.
an SSE stream hitting its timeout mid-stream) — either way `ms` reflects how
long it took to fail.

## Development

```bash
# Install dependencies
npm install

# Type check
npm run typecheck

# Build
npm run build

# Run in development mode
DOCKHAND_URL=https://your-server.com \
DOCKHAND_USERNAME=admin \
DOCKHAND_PASSWORD=secret \
npm run dev
```

### Dockhand API spec

MCP tool routes, query parameters, and request-body contracts are all derived from a single pinned source, `docs/dockhand-openapi.json` — fetched from a fixed upstream `Finsys/dockhand` commit by `scripts/fetch-openapi.mjs` (the pin is mirrored in `src/openapi/pinned.ts` and kept in sync with `SOURCE_COMMIT` in that script).

- `npm run api:validate` is a hard, PR-blocking CI gate: it fails the build on route/query mismatches and on a tool missing a required body field (`BODY_PARAM_MISSING_REQUIRED`); other body-contract findings (unknown body fields, untyped passthrough, unresolved contracts, missing tools) stay advisory-only — see [`docs/body-contract-report.md`](docs/body-contract-report.md).
- `npm run api:coverage-doc` and `npm run api:tool-endpoint-map` regenerate the derived docs (`docs/coverage.md`, `src/openapi/tool-endpoint-map.ts`, `docs/body-contract-report.md`); CI checks they're in sync with the code on every PR.
- A weekly workflow (`.github/workflows/drift-bump.yml`) bumps the pinned commit toward upstream `main` and opens a PR — no auto-merge, so any body-contract drift from a new Dockhand release is caught by the hard gate above before it ships.
- Version-gating (comparing the live Dockhand server's version against the pinned spec) is a separate, not-yet-implemented follow-up.

### Linting

`npm run lint` lints `src/` and `tests/` with two rules: `no-unused-vars` and
`no-explicit-any`. Because `typescript-eslint` does not support the pinned
`typescript@^7.0.2` compiler — it hard-throws on TS 7.0, not just a peer warning: see
[typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)
— the lint runs inside a throwaway `node:22` container with pinned TypeScript 5 (the
language is identical across TS 5/6/7; only the compiler differs). It mounts `src/`,
`tests/` and `eslint.config.js` read-only, so **Docker is required** to run it. The same
script runs as a hard gate in CI. Unused imports/locals are additionally caught natively on
TS 7 by `tsc` (`noUnusedLocals`/`noUnusedParameters` in `tsconfig.tests.json`, via
`npm run typecheck:tests`).

### Testing conventions

These grew out of the test-hardening review of PRs #210–#215 (Issue #224) — several
tests there passed while proving nothing. Two mechanical rules and one habit came out
of it, and are enforced or expected repo-wide:

**`noUnusedLocals` / `noUnusedParameters` stay on for tests.** They are set in
`tsconfig.tests.json` and checked by `npm run typecheck:tests` (part of CI). The
reason to keep them, spelled out: a value parsed from output into a local that is
then never asserted on is a *dead assertion* — a test that looks like it checks
something but doesn't. With these flags on, that is a compile error instead of a
silently green test. Do not relax them for test files, and do not add a per-file
tsconfig under `tests/` to opt a file back out.

**A negative assertion must name the field it denies.** `expect(raw).not.toContain('42')`
over a whole serialized blob is a coincidence waiting to happen — it can also match a
timestamp, an id, or an unrelated field, so it can fail for the wrong reason (or, for
a keyword sweep, fail because an unrelated *legitimate* field's name happens to contain
the word). Real case in #215: `not.toContain('42')` collided with a timestamp. Parse the
output and assert on the specific field (`obj.route`, `obj.err.type`) instead of the raw
string. When the whole point of the check is "no *unexpected* field anywhere in the
tree carries this", walk the object (see `walkEntries()` in
`tests/tools/meta.self-check.test.ts`, or `quotedFields()` /
`statusBytesSegment()` in `tests/access-log.test.ts`) and name the offending path in
the assertion message — do not fall back to `JSON.stringify(value)` plus a blind regex.

**Counter-check every new regression test against the un-fixed code, once.** If a test
stays green against the version of the code it exists to catch, it proves nothing — a
fallback path, a duplicate-key dedupe, or an env-driven later failure can all keep a
test green for the wrong reason (all three happened across #214/#215). Before
considering a new regression test done: revert the fix (or otherwise reintroduce the
bug) locally, run the test, confirm it fails **for the reason the test claims to check**,
then restore the fix.

## License

[MIT](LICENSE)

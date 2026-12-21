# MCP-Dockhand — API-Coverage

> **Auto-generiert** von `scripts/generate-coverage-doc.mjs` — nicht von Hand editieren.
> Wird täglich vom Workflow `.github/workflows/api-schema-sync.yml` neu erzeugt und bei
> Änderung committet. Grundlage: `docs/dockhand-openapi.json` (via `deriveRoutesFromOpenapi()`).

**Erzeugt:** 2026-12-21T06:19:38.704Z
**Dockhand-Upstream-Commit:** `fc9d70a229b33acd9c163a3b0bc3c67cd8fc9f7c`
**Schema-Endpunkte gesamt:** 296

## Coverage

**99.0%** (392/396 in-Scope-Endpunkte haben ein MCP-Tool)

| Status | Anzahl |
|--------|--------|
| COVERED | 392 |
| MISSING_TOOL | 4 |
| Deliberately omitted (Registry, siehe unten) | 5 |
| ORPHANED_TOOL | 0 |
| Bewusst ausgeschlossen (Streams, Callbacks, interne Routen) | 26 |

## MISSING_TOOL — nach Bereich

Endpunkte, die laut Schema existieren, aber (noch) kein MCP-Tool haben — gruppiert nach dem
ersten Pfad-Segment nach `/api/`:

### git (1)

| HTTP | Pfad | Path-Parameter |
|------|------|----------------|
| GET | `/api/git/stacks/{id}/review` | id |

### registry (3)

| HTTP | Pfad | Path-Parameter |
|------|------|----------------|
| GET | `/api/registry/dhi/catalog` | - |
| GET | `/api/registry/dhi/categories` | - |
| GET | `/api/registry/dhi/included` | - |

## Deliberately omitted (with reason)

Endpunkte, die laut Schema existieren, aber laut `docs/omitted-endpoints.json` bewusst
NIE ein MCP-Tool bekommen sollen. Unterscheidet sich von MISSING_TOOL oben: dort stehen
echte, noch offene Lücken (z.B. die Backup-API, siehe #202).

| HTTP | Pfad | Begründung | ADR |
|------|------|------------|-----|
| POST | `/api/auth/oidc/backchannel-logout` | Inbound OIDC Back-Channel Logout receiver (Dockhand 1.0.55+, #340): the identity provider POSTs a signed, form-encoded logout_token to end the sessions it names. Public by design, its only credential is the IdP's signature. An MCP client is never the IdP and holds no token to send, so there is no tool use case (same reasoning as GET /api/auth/oidc/callback). | docs/adr/0001-omission-registry.md |
| GET | `/api/container-events` | Endless Server-Sent-Events stream (Dockhand 1.0.61, Finsys/dockhand src/routes/api/container-events/+server.ts): it never completes, emitting `connected`, a `heartbeat` every 5 seconds and a `change` event per container state change, so a request/response MCP tool has nothing to return. It exists to keep the UI's container lists fresh; an agent reads current state with list_containers. Same reasoning as GET /api/events and the other stream endpoints. | docs/adr/0001-omission-registry.md |
| POST | `/api/exposure-status` | Dismisses the warning that the instance listens beyond localhost with authentication off and a writable Docker socket (Dockhand 1.0.55+, #340). Answers 403 whenever authentication is on, and when it is off the warning is the operator's only notice of an unauthenticated, Docker-socket-capable instance. Dismissing it is a human decision, not something an agent should do on the operator's behalf. The read side is get_exposure_status. | docs/adr/0001-omission-registry.md |
| POST | `/api/git/stacks/{id}/env-files` | Entfernt in #171 — read-only Aufgabe, redundant zu get_git_stack_env_files (GET) plus update_git_stack/update_stack_env für Änderungen. Kein zusätzliches Tool nötig. | docs/adr/0001-omission-registry.md |
| POST | `/api/git/stacks/{id}/webhook` | Eingehender Webhook-EMPFAENGER, kein aufrufbarer Vorgang: GitHub/GitLab rufen ihn mit einer Signatur bzw. einem Token auf, die der Handler prueft, und deployen damit den Git-Stack. Ein Agent hat weder die Signatur noch einen Grund, sie nachzubilden — fuer den absichtlichen Deploy gibt es deploy_git_stack, fuer die Webhook-Verwaltung get_git_stack_webhook (GET, vorhanden). Der Endpunkt taucht sonst dauerhaft als MISSING_TOOL auf und laesst den Luecken-Zaehler groesser aussehen, als er ist. | docs/adr/0001-omission-registry.md |

## Details

Der vollständige Report inkl. aller COVERED-Endpunkte und weiterer Prüfungen
(PARAM_MISMATCH, MISSING_ENCODE, QUERY_PARAM_*) entsteht bei jedem Lauf von
`node scripts/validate-mcp-tools.mjs` als `validation-report.md` (nicht eingecheckt).


/**
 * Exposes the pinned Dockhand OpenAPI source commit as an importable TS constant.
 *
 * The commit itself is already pinned in `scripts/fetch-openapi.mjs` (`SOURCE_COMMIT`,
 * exported from that module) — but `scripts/` sits outside tsconfig's `rootDir: "./src"`
 * (see the "rootDir constraint" note at the top of `src/openapi/spec-loader.ts`, which
 * hits the same wall for `docs/dockhand-openapi.json`), so `src/` code cannot statically
 * import from it. This constant is a small, hand-maintained mirror kept in sync with
 * `SOURCE_COMMIT` — update both together whenever the pinned commit changes.
 */

export const PINNED_DOCKHAND_OPENAPI_COMMIT = 'fc9d70a229b33acd9c163a3b0bc3c67cd8fc9f7c';

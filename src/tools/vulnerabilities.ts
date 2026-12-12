/**
 * Image vulnerability reporting tools.
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { DockhandClient } from '../client/dockhand-client.js';
import { registerTool, jsonResponse } from '../utils/tool-helper.js';

/**
 * Dockhand 1.0.61 lets the vulnerability list, count, export and scan-all endpoints take a
 * comma-separated `env` (ground truth: Finsys/dockhand v1.0.61,
 * src/routes/api/vulnerabilities/**\/+server.ts, parseEnvList in
 * src/lib/server/vuln-access-core.ts). Ids the caller cannot access are dropped, not 403'd.
 * The first environment stays the existing `environmentId` argument, so every current call is
 * unchanged; further ones go in `additionalEnvironmentIds`.
 */
const ADDITIONAL_ENVIRONMENT_IDS = z.array(z.number().int().nonnegative()).optional()
  .describe('Further environment IDs to cover in the same call; results are merged across all of them and environments you cannot access are dropped, not rejected. Dockhand 1.0.61+ (older versions read only the first ID)');

/** One id stays a number (unchanged request); several become the comma-separated list. */
function envQuery(environmentId: number | undefined, additional: number[] | undefined): number | string | undefined {
  const ids = [...new Set([...(environmentId === undefined ? [] : [environmentId]), ...(additional ?? [])])];
  if (ids.length === 0) return undefined;
  return ids.length === 1 ? ids[0] : ids.join(',');
}

export function registerVulnerabilityTools(server: McpServer, client: DockhandClient): void {

  registerTool(server, 'list_vulnerabilities',
    {
      environmentId: z.number().describe('Environment ID (required)'),
      additionalEnvironmentIds: ADDITIONAL_ENVIRONMENT_IDS,
    },
    async ({ environmentId, additionalEnvironmentIds }) => {
      return jsonResponse(await client.get('/api/vulnerabilities', { env: envQuery(environmentId, additionalEnvironmentIds) }));
    }
  );

  registerTool(server, 'get_vulnerability_count',
    {
      environmentId: z.number().describe('Environment ID (required)'),
      groupBy: z.enum(['container', 'image', 'stack']).optional().describe('Return per-container, per-image or per-stack counts ({groupBy, groups}, most severe first) instead of the totals. Dockhand 1.0.55+'),
      additionalEnvironmentIds: ADDITIONAL_ENVIRONMENT_IDS,
    },
    async ({ environmentId, groupBy, additionalEnvironmentIds }) => {
      // The handler merges several environments only WITHOUT groupBy. With groupBy the request
      // takes the single-environment path, where authorizeVulnAccess parses `env` with
      // Number() and answers 400 "Invalid env" for a list (vuln-access.ts, v1.0.61). Refuse
      // client-side so the caller gets a clear message instead.
      if (groupBy !== undefined && envQuery(environmentId, additionalEnvironmentIds) !== environmentId) {
        throw new Error('groupBy is single-environment only: Dockhand rejects an environment list combined with groupBy (400 "Invalid env"). Call once per environment, or drop groupBy to merge.');
      }
      const query: Record<string, string | number> = { env: envQuery(environmentId, additionalEnvironmentIds) as string | number };
      if (groupBy !== undefined) query.groupBy = groupBy;
      return jsonResponse(await client.get('/api/vulnerabilities/count', query));
    }
  );

  registerTool(server, 'export_vulnerabilities',
    {
      environmentId: z.number().describe('Environment ID (required)'),
      format: z.string().optional().describe('Export format, e.g. "json" or "csv". With several environments the CSV gains an "Environment" column'),
      additionalEnvironmentIds: ADDITIONAL_ENVIRONMENT_IDS,
    },
    async ({ environmentId, format, additionalEnvironmentIds }) => {
      return jsonResponse(await client.get('/api/vulnerabilities/export', { env: envQuery(environmentId, additionalEnvironmentIds), format }));
    }
  );

  registerTool(server, 'scan_all_vulnerabilities',
    {
      environmentId: z.number().optional().describe('Environment ID to scope the scan to (optional)'),
      additionalEnvironmentIds: ADDITIONAL_ENVIRONMENT_IDS,
    },
    async ({ environmentId, additionalEnvironmentIds }) => {
      return jsonResponse(await client.post('/api/vulnerabilities/scan-all', undefined, { env: envQuery(environmentId, additionalEnvironmentIds) }));
    }
  );
}

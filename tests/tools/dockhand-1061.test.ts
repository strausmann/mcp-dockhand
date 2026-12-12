/**
 * Tools and contract fields added for Dockhand 1.0.60 and 1.0.61.
 *
 * Request shapes were read off the real Finsys/dockhand v1.0.61 handlers
 * (c1c7367fb1a3367c1a51a5a80478598af8a08036), not the changelog or the spec alone:
 *   src/routes/api/environments/[id]/build-cache-prune/+server.ts (added in v1.0.60)
 *     GET  -> {settings: {enabled, cronExpression, pruneMode, until?, reservedSpace?}}
 *     POST body {enabled, cronExpression, pruneMode, until, reservedSpace}; NOT merged:
 *          `enabled: data.enabled ?? false`, `cronExpression || '0 3 * * 0'`,
 *          `pruneMode === 'all' ? 'all' : 'dangling'`, absent until/reservedSpace -> undefined.
 *     PUT  -> runs the prune now, no body.
 *   src/routes/api/prune/build-cache/+server.ts (added in v1.0.60)
 *     POST ?env, ?all ("true" only), ?until, ?reserved-space (hyphenated, parseInt).
 *   src/routes/api/container-events/+server.ts (added in v1.0.61): an endless SSE stream,
 *     omitted (docs/omitted-endpoints.json).
 *   src/routes/api/vulnerabilities/{,count,export}/+server.ts and scan-all/+server.ts:
 *     `env` may be a comma-separated list since v1.0.61; count only merges WITHOUT groupBy
 *     (with groupBy the single-environment path answers 400 "Invalid env" for a list,
 *     vuln-access.ts authorizeVulnAccess).
 *   src/routes/api/images/scan/+server.ts: GET answers 400 "env is required" when auth is on.
 */
import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { registerEnvironmentTools } from '../../src/tools/environments.js';
import { registerSystemTools } from '../../src/tools/system.js';
import { registerVulnerabilityTools } from '../../src/tools/vulnerabilities.js';
import { registerImageTools } from '../../src/tools/images.js';
import { describeTool } from '../../src/openapi/describe-tool.js';
import { TOOL_ENDPOINT_MAP } from '../../src/openapi/tool-endpoint-map.js';

type ToolHandler = (args: Record<string, unknown>) => Promise<unknown>;
type ZodShape = Record<string, z.ZodTypeAny>;

interface MockClient {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  put: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  postSSE: ReturnType<typeof vi.fn>;
  putSSE: ReturnType<typeof vi.fn>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Register = (server: any, client: any) => void;

function setup(register: Register) {
  const handlers = new Map<string, ToolHandler>();
  const schemas = new Map<string, ZodShape>();
  const server = {
    tool: (name: string, _d: string, s: ZodShape, _a: unknown, cb: ToolHandler) => {
      handlers.set(name, cb);
      schemas.set(name, s);
    },
  };
  const client: MockClient = {
    get: vi.fn().mockResolvedValue({ ok: true }),
    post: vi.fn().mockResolvedValue({ ok: true }),
    put: vi.fn().mockResolvedValue({ ok: true }),
    delete: vi.fn().mockResolvedValue({ ok: true }),
    postSSE: vi.fn().mockResolvedValue({ ok: true }),
    putSSE: vi.fn().mockResolvedValue({ ok: true }),
  };
  register(server, client);
  return { handlers, schemas, client };
}

function handlerOf(ctx: ReturnType<typeof setup>, name: string): ToolHandler {
  const handler = ctx.handlers.get(name);
  if (!handler) throw new Error(`${name} was not registered`);
  return handler;
}

async function call(register: Register, name: string, args: Record<string, unknown>) {
  const ctx = setup(register);
  const result = await handlerOf(ctx, name)(args);
  return { ...ctx, result };
}

function out(res: unknown): unknown {
  return JSON.parse((res as { content: { text: string }[] }).content[0]!.text);
}

function isError(res: unknown): boolean {
  return (res as { isError?: boolean }).isError === true;
}

function parse(ctx: ReturnType<typeof setup>, name: string, args: Record<string, unknown>) {
  return z.object(ctx.schemas.get(name)!).safeParse(args);
}

/** Backend 4xx/5xx and network failures both reach the caller as a tool error, not a crash. */
async function expectFailureSurfaces(
  register: Register,
  name: string,
  method: keyof MockClient,
  args: Record<string, unknown>,
) {
  for (const error of [new Error('400: rejected by Dockhand'), new Error('500: Internal Server Error'), new TypeError('fetch failed: ECONNREFUSED')]) {
    const ctx = setup(register);
    ctx.client[method].mockRejectedValueOnce(error);
    const result = await handlerOf(ctx, name)(args);
    expect(ctx.client[method]).toHaveBeenCalledTimes(1);
    expect(isError(result)).toBe(true);
    expect((out(result) as { error?: string }).error).toContain(error.message.split(':')[0]);
  }
}

describe('get_environment_build_cache_prune (1.0.60)', () => {
  it('reads GET /api/environments/{id}/build-cache-prune', async () => {
    const ctx = setup(registerEnvironmentTools);
    ctx.client.get.mockResolvedValueOnce({ settings: { enabled: false, cronExpression: '0 3 * * 0', pruneMode: 'dangling' } });
    const result = await handlerOf(ctx, 'get_environment_build_cache_prune')({ environmentId: 4 });
    expect(ctx.client.get).toHaveBeenCalledWith('/api/environments/4/build-cache-prune');
    expect(out(result)).toEqual({ settings: { enabled: false, cronExpression: '0 3 * * 0', pruneMode: 'dangling' } });
  });

  it('surfaces backend and network errors', async () => {
    await expectFailureSurfaces(registerEnvironmentTools, 'get_environment_build_cache_prune', 'get', { environmentId: 4 });
  });
});

describe('set_environment_build_cache_prune (1.0.60)', () => {
  it('sends every supplied field in the POST body', async () => {
    const { client } = await call(registerEnvironmentTools, 'set_environment_build_cache_prune', {
      environmentId: 4, enabled: true, cronExpression: '0 3 * * 0', pruneMode: 'all', until: '336h', reservedSpace: 1073741824,
    });
    expect(client.post).toHaveBeenCalledWith('/api/environments/4/build-cache-prune', {
      enabled: true, cronExpression: '0 3 * * 0', pruneMode: 'all', until: '336h', reservedSpace: 1073741824,
    });
  });

  it('sends only enabled when nothing else is given (an omitted field is not invented client-side)', async () => {
    const { client } = await call(registerEnvironmentTools, 'set_environment_build_cache_prune', { environmentId: 4, enabled: false });
    expect(client.post).toHaveBeenCalledWith('/api/environments/4/build-cache-prune', { enabled: false });
  });

  it('requires enabled: the handler stores false for an omitted value, so a body without it would disable the schedule', () => {
    const ctx = setup(registerEnvironmentTools);
    const name = 'set_environment_build_cache_prune';
    expect(parse(ctx, name, { environmentId: 4 }).success).toBe(false);
    expect(parse(ctx, name, { enabled: true }).success).toBe(false);
    expect(parse(ctx, name, { environmentId: 4, enabled: 'true' }).success).toBe(false);
    expect(parse(ctx, name, { environmentId: 4, enabled: true }).success).toBe(true);
  });

  it('accepts only the two prune modes the handler knows and a positive whole byte count', () => {
    const ctx = setup(registerEnvironmentTools);
    const name = 'set_environment_build_cache_prune';
    expect(parse(ctx, name, { environmentId: 4, enabled: true, pruneMode: 'everything' }).success).toBe(false);
    expect(parse(ctx, name, { environmentId: 4, enabled: true, pruneMode: 'dangling' }).success).toBe(true);
    expect(parse(ctx, name, { environmentId: 4, enabled: true, reservedSpace: 0 }).success).toBe(false);
    expect(parse(ctx, name, { environmentId: 4, enabled: true, reservedSpace: 1.5 }).success).toBe(false);
  });

  it('surfaces backend and network errors (e.g. 400 Invalid cron expression)', async () => {
    await expectFailureSurfaces(registerEnvironmentTools, 'set_environment_build_cache_prune', 'post', { environmentId: 4, enabled: true, cronExpression: 'nope' });
  });
});

describe('set_environment_build_cache_prune description (1.0.60)', () => {
  it('says that the call replaces the schedule and what is kept', () => {
    const text = describeTool('set_environment_build_cache_prune');
    expect(text).toContain('replaces the whole schedule');
    expect(text).toContain('lastPruned, lastResult');
    expect(text).toContain('{success, settings}');
  });
});

describe('trigger_environment_build_cache_prune (1.0.60)', () => {
  it('runs PUT /api/environments/{id}/build-cache-prune without a body', async () => {
    const { client } = await call(registerEnvironmentTools, 'trigger_environment_build_cache_prune', { environmentId: 4 });
    expect(client.put).toHaveBeenCalledWith('/api/environments/4/build-cache-prune', undefined);
    expect(client.post).not.toHaveBeenCalled();
  });

  it('surfaces backend and network errors (e.g. 400 Docker error, 404 unknown environment)', async () => {
    await expectFailureSurfaces(registerEnvironmentTools, 'trigger_environment_build_cache_prune', 'put', { environmentId: 4 });
  });
});

describe('prune_build_cache (1.0.60)', () => {
  it('sends only env when nothing else is given (dangling cache, the handler default)', async () => {
    const { client } = await call(registerSystemTools, 'prune_build_cache', { environmentId: 2 });
    expect(client.post).toHaveBeenCalledWith('/api/prune/build-cache', undefined, { env: 2 });
  });

  it('sends all as the string "true" and reserved-space with the hyphen the handler reads', async () => {
    const { client } = await call(registerSystemTools, 'prune_build_cache', { environmentId: 2, all: true, until: '24h', reservedSpace: 5000 });
    expect(client.post).toHaveBeenCalledWith('/api/prune/build-cache', undefined, { env: 2, all: 'true', until: '24h', 'reserved-space': 5000 });
  });

  it('sends all=false explicitly rather than dropping it (still dangling-only, and visible in the request)', async () => {
    const { client } = await call(registerSystemTools, 'prune_build_cache', { environmentId: 2, all: false });
    expect(client.post).toHaveBeenCalledWith('/api/prune/build-cache', undefined, { env: 2, all: 'false' });
  });

  it('requires environmentId and rejects a negative or fractional reserved space', () => {
    const ctx = setup(registerSystemTools);
    expect(parse(ctx, 'prune_build_cache', {}).success).toBe(false);
    expect(parse(ctx, 'prune_build_cache', { environmentId: 2, reservedSpace: -1 }).success).toBe(false);
    expect(parse(ctx, 'prune_build_cache', { environmentId: 2, reservedSpace: 0.5 }).success).toBe(false);
    expect(parse(ctx, 'prune_build_cache', { environmentId: 2, reservedSpace: 0 }).success).toBe(true);
  });

  it('surfaces backend and network errors', async () => {
    await expectFailureSurfaces(registerSystemTools, 'prune_build_cache', 'post', { environmentId: 2 });
  });
});

describe('GET /api/container-events stays unmapped (1.0.61)', () => {
  it('no tool targets the endless SSE stream', () => {
    const targets = Object.values(TOOL_ENDPOINT_MAP).map((e) => e.path);
    expect(targets).not.toContain('/api/container-events');
  });
});

describe('multi-environment vulnerability endpoints (1.0.61)', () => {
  const ENV = '/api/vulnerabilities';

  it('keeps a single environment as the plain number, so existing calls are unchanged', async () => {
    const list = await call(registerVulnerabilityTools, 'list_vulnerabilities', { environmentId: 1 });
    expect(list.client.get).toHaveBeenCalledWith(ENV, { env: 1 });
    const scan = await call(registerVulnerabilityTools, 'scan_all_vulnerabilities', { environmentId: 1 });
    expect(scan.client.post).toHaveBeenCalledWith(`${ENV}/scan-all`, undefined, { env: 1 });
  });

  it('joins several environments into the comma-separated list the handlers parse', async () => {
    const list = await call(registerVulnerabilityTools, 'list_vulnerabilities', { environmentId: 1, additionalEnvironmentIds: [2, 5] });
    expect(list.client.get).toHaveBeenCalledWith(ENV, { env: '1,2,5' });
    const count = await call(registerVulnerabilityTools, 'get_vulnerability_count', { environmentId: 1, additionalEnvironmentIds: [2] });
    expect(count.client.get).toHaveBeenCalledWith(`${ENV}/count`, { env: '1,2' });
    const exp = await call(registerVulnerabilityTools, 'export_vulnerabilities', { environmentId: 1, format: 'csv', additionalEnvironmentIds: [2] });
    expect(exp.client.get).toHaveBeenCalledWith(`${ENV}/export`, { env: '1,2', format: 'csv' });
    const scan = await call(registerVulnerabilityTools, 'scan_all_vulnerabilities', { environmentId: 1, additionalEnvironmentIds: [2] });
    expect(scan.client.post).toHaveBeenCalledWith(`${ENV}/scan-all`, undefined, { env: '1,2' });
  });

  it('drops duplicates and falls back to a plain number when they collapse to one environment', async () => {
    const dup = await call(registerVulnerabilityTools, 'list_vulnerabilities', { environmentId: 1, additionalEnvironmentIds: [1, 2, 2] });
    expect(dup.client.get).toHaveBeenCalledWith(ENV, { env: '1,2' });
    const same = await call(registerVulnerabilityTools, 'list_vulnerabilities', { environmentId: 3, additionalEnvironmentIds: [3] });
    expect(same.client.get).toHaveBeenCalledWith(ENV, { env: 3 });
  });

  it('scan_all_vulnerabilities still runs without any environment, and with only the additional ones', async () => {
    const none = await call(registerVulnerabilityTools, 'scan_all_vulnerabilities', {});
    expect(none.client.post).toHaveBeenCalledWith(`${ENV}/scan-all`, undefined, { env: undefined });
    const only = await call(registerVulnerabilityTools, 'scan_all_vulnerabilities', { additionalEnvironmentIds: [4, 6] });
    expect(only.client.post).toHaveBeenCalledWith(`${ENV}/scan-all`, undefined, { env: '4,6' });
  });

  it('refuses groupBy together with further environments (Dockhand would answer 400 Invalid env)', async () => {
    const ctx = setup(registerVulnerabilityTools);
    const result = await handlerOf(ctx, 'get_vulnerability_count')({ environmentId: 1, groupBy: 'stack', additionalEnvironmentIds: [2] });
    expect(isError(result)).toBe(true);
    expect((out(result) as { error?: string }).error).toContain('groupBy is single-environment only');
    expect((out(result) as { error?: string }).error).toContain('Invalid env');
    expect(ctx.client.get).not.toHaveBeenCalled();
  });

  it('still allows groupBy when the additional list only repeats the first environment', async () => {
    const { client } = await call(registerVulnerabilityTools, 'get_vulnerability_count', { environmentId: 1, groupBy: 'image', additionalEnvironmentIds: [1] });
    expect(client.get).toHaveBeenCalledWith(`${ENV}/count`, { env: 1, groupBy: 'image' });
  });

  it('rejects negative and fractional environment ids client-side (the handler would 400 on them)', () => {
    const ctx = setup(registerVulnerabilityTools);
    expect(parse(ctx, 'list_vulnerabilities', { environmentId: 1, additionalEnvironmentIds: [-1] }).success).toBe(false);
    expect(parse(ctx, 'list_vulnerabilities', { environmentId: 1, additionalEnvironmentIds: [1.5] }).success).toBe(false);
    expect(parse(ctx, 'list_vulnerabilities', { environmentId: 1, additionalEnvironmentIds: [2] }).success).toBe(true);
  });

  it('surfaces backend and network errors from the multi-environment call', async () => {
    await expectFailureSurfaces(registerVulnerabilityTools, 'list_vulnerabilities', 'get', { environmentId: 1, additionalEnvironmentIds: [2] });
    await expectFailureSurfaces(registerVulnerabilityTools, 'scan_all_vulnerabilities', 'post', { environmentId: 1, additionalEnvironmentIds: [2] });
  });
});

describe('list_image_scans environment requirement (1.0.61)', () => {
  it('stays optional (auth-off instances accept the call) but says when it is required', () => {
    const ctx = setup(registerImageTools);
    expect(parse(ctx, 'list_image_scans', { image: 'nginx:latest' }).success).toBe(true);
    const description = ctx.schemas.get('list_image_scans')!.environmentId!.description ?? '';
    expect(description).toContain('Required when Dockhand authentication is enabled');
  });

  it('passes env when given and omits it otherwise', async () => {
    const withEnv = await call(registerImageTools, 'list_image_scans', { image: 'nginx:latest', environmentId: 2 });
    expect(withEnv.client.get).toHaveBeenCalledWith('/api/images/scan', { image: 'nginx:latest', env: 2 });
    const without = await call(registerImageTools, 'list_image_scans', { image: 'nginx:latest' });
    expect(without.client.get).toHaveBeenCalledWith('/api/images/scan', { image: 'nginx:latest' });
  });
});

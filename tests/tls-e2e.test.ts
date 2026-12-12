import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import https from 'node:https';
import http from 'node:http';
import tls from 'node:tls';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { X509Certificate } from 'node:crypto';
import { createServer } from '../src/server.js';
import type { TlsWatchOptions } from '../src/tls.js';
import type { ServerConfig } from '../src/server.js';
import { logger } from '../src/utils/logger.js';
import { probeHealth } from '../src/healthcheck.js';
import { makeTestCert, type TestCert } from './helpers/tls-fixtures.js';

const DUMMY_DOCKHAND: ServerConfig['dockhand'] = { url: 'http://dockhand.invalid', username: 'd', password: 'd' };
const INITIALIZE = JSON.stringify({
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'tls-test', version: '0' } },
});

let dir: string;
let server: Server | undefined;
const certFile = () => join(dir, 'tls.crt');
const keyFile = () => join(dir, 'tls.key');

function install(pair: TestCert): void {
  // Write-then-rename, the way renewal tools replace files.
  writeFileSync(join(dir, 'tls.crt.tmp'), pair.cert);
  writeFileSync(join(dir, 'tls.key.tmp'), pair.key);
  renameSync(join(dir, 'tls.key.tmp'), keyFile());
  renameSync(join(dir, 'tls.crt.tmp'), certFile());
}
const fingerprintOf = (pair: TestCert): string => new X509Certificate(pair.cert).fingerprint256;

/** Watcher effectively off: a huge debounce and housekeeping period, so only SIGHUP can trigger a reload. */
const NO_WATCH: TlsWatchOptions = { debounceMs: 3_600_000, checkIntervalMs: 3_600_000 };

async function start(tlsOn: boolean, tlsWatch?: TlsWatchOptions): Promise<number> {
  server = await createServer({
    dockhand: DUMMY_DOCKHAND,
    port: 0,
    host: '127.0.0.1',
    ...(tlsWatch ? { tlsWatch } : {}),
    ...(tlsOn ? { tls: { certFile: certFile(), keyFile: keyFile(), minVersion: 'TLSv1.2' as const } } : {}),
  });
  return (server.address() as AddressInfo).port;
}

/** Fingerprint of the certificate a fresh connection is actually served. */
function servedFingerprint(port: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host: '127.0.0.1', port, servername: 'localhost', rejectUnauthorized: false }, () => {
      const fp = socket.getPeerCertificate().fingerprint256;
      socket.end();
      resolve(fp);
    });
    socket.on('error', reject);
  });
}

async function waitFor<T>(fn: () => Promise<T> | T, ok: (v: T) => boolean, ms = 6000): Promise<T> {
  const deadline = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (ok(v) || Date.now() > deadline) return v;
    await new Promise((r) => setTimeout(r, 100));
  }
}

function initialize(port: number, ca?: string): Promise<{ statusCode: number; sessionId?: string; protocol?: string }> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        host: '127.0.0.1',
        port,
        servername: 'localhost',
        path: '/mcp',
        method: 'POST',
        ca,
        agent: false,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Connection: 'close' },
      },
      (res) => {
        const protocol = (res.socket as tls.TLSSocket).getProtocol() ?? undefined;
        res.on('data', () => {});
        res.on('end', () =>
          resolve({ statusCode: res.statusCode ?? 0, sessionId: res.headers['mcp-session-id'] as string | undefined, protocol }),
        );
      },
    );
    req.on('error', reject);
    req.end(INITIALIZE);
  });
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'mcp-tls-e2e-'));
});
afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  if (server) {
    await new Promise<void>((resolve) => server!.close(() => resolve()));
    server = undefined;
  }
  rmSync(dir, { recursive: true, force: true });
});

describe('native HTTPS', () => {
  it('serves an MCP initialize over TLS with a certificate the client verifies against the CA', async () => {
    const pair = makeTestCert();
    install(pair);
    const port = await start(true);
    const res = await initialize(port, pair.cert);
    expect(res.statusCode).toBe(200);
    expect(res.sessionId).toBeTruthy();
    expect(['TLSv1.2', 'TLSv1.3']).toContain(res.protocol);
    expect(await servedFingerprint(port)).toBe(fingerprintOf(pair));
  });

  it('rejects a client that does not trust the certificate', async () => {
    install(makeTestCert());
    const port = await start(true);
    await expect(initialize(port)).rejects.toThrow(/self-signed|unable to verify|DEPTH_ZERO/);
  });

  it('does not answer plain HTTP in TLS mode', async () => {
    install(makeTestCert());
    const port = await start(true);
    const outcome = await new Promise<string>((resolve) => {
      const req = http.get({ host: '127.0.0.1', port, path: '/health', agent: false }, (res) => {
        res.resume();
        resolve(`status ${res.statusCode}`);
      });
      req.on('error', () => resolve('error'));
      req.setTimeout(2000, () => {
        req.destroy();
        resolve('timeout-or-error');
      });
    });
    expect(outcome).not.toBe('status 200');
  });

  it('keeps plain HTTP when no TLS variable is set', async () => {
    vi.stubEnv('MCP_TLS_CERT_FILE', '');
    vi.stubEnv('MCP_TLS_KEY_FILE', '');
    const port = await start(false);
    const status = await new Promise<number>((resolve, reject) => {
      http.get({ host: '127.0.0.1', port, path: '/health', agent: false }, (res) => {
        res.resume();
        resolve(res.statusCode ?? 0);
      }).on('error', reject);
    });
    expect(status).toBe(200);
  });

  it('refuses to start with only one of the two variables (no HTTP fallback)', async () => {
    vi.stubEnv('MCP_TLS_CERT_FILE', certFile());
    vi.stubEnv('MCP_TLS_KEY_FILE', '');
    await expect(createServer({ dockhand: DUMMY_DOCKHAND, port: 0, host: '127.0.0.1' })).rejects.toThrow(/MCP_TLS_KEY_FILE/);
  });

  it('refuses to start when the certificate file is missing or invalid', async () => {
    vi.stubEnv('MCP_TLS_CERT_FILE', certFile());
    vi.stubEnv('MCP_TLS_KEY_FILE', keyFile());
    await expect(createServer({ dockhand: DUMMY_DOCKHAND, port: 0, host: '127.0.0.1' })).rejects.toThrow(/cannot read/);
    writeFileSync(certFile(), 'garbage');
    writeFileSync(keyFile(), 'garbage');
    await expect(createServer({ dockhand: DUMMY_DOCKHAND, port: 0, host: '127.0.0.1' })).rejects.toThrow(/not a valid, matching/);
  });

  it('reads MCP_TLS_* from the environment when no explicit config is passed', async () => {
    const pair = makeTestCert();
    install(pair);
    vi.stubEnv('MCP_TLS_CERT_FILE', certFile());
    vi.stubEnv('MCP_TLS_KEY_FILE', keyFile());
    server = await createServer({ dockhand: DUMMY_DOCKHAND, port: 0, host: '127.0.0.1' });
    const port = (server.address() as AddressInfo).port;
    expect(await servedFingerprint(port)).toBe(fingerprintOf(pair));
  });

  it('healthcheck probe succeeds against a self-signed TLS server only in TLS mode', async () => {
    install(makeTestCert());
    const port = await start(true);
    expect(await probeHealth({ port, tls: true })).toBe(true);
    expect(await probeHealth({ port, tls: false, timeoutMs: 1500 })).toBe(false);
  });
});

describe('certificate reload', () => {
  it('serves the renewed certificate after the files are replaced (file watch, no restart)', async () => {
    const a = makeTestCert();
    const b = makeTestCert();
    install(a);
    const port = await start(true);
    expect(await servedFingerprint(port)).toBe(fingerprintOf(a));
    install(b);
    const served = await waitFor(() => servedFingerprint(port), (fp) => fp === fingerprintOf(b));
    expect(served).toBe(fingerprintOf(b));
  });

  it('reloads on SIGHUP alone (watcher disabled, checked immediately after the signal)', async () => {
    const a = makeTestCert();
    const b = makeTestCert();
    install(a);
    const port = await start(true, NO_WATCH);
    writeFileSync(keyFile(), b.key);
    writeFileSync(certFile(), b.cert);
    // Without a SIGHUP the watcher would need an hour: nothing else can have reloaded.
    expect(await servedFingerprint(port)).toBe(fingerprintOf(a));
    process.emit('SIGHUP');
    // The reload is synchronous: no waiting, the very next connection gets the new certificate.
    expect(await servedFingerprint(port)).toBe(fingerprintOf(b));
  });

  it('keeps the old certificate and warns when the new pair is invalid, then recovers (SIGHUP only)', async () => {
    const a = makeTestCert();
    install(a);
    const warn = vi.spyOn(logger, 'warn');
    const port = await start(true, NO_WATCH);
    const skipped = () => warn.mock.calls.filter((c) => String(c[1]).includes('TLS reload skipped')).length;

    writeFileSync(certFile(), 'garbage');
    process.emit('SIGHUP');
    expect(skipped()).toBe(1);
    expect(await servedFingerprint(port)).toBe(fingerprintOf(a));

    const b = makeTestCert();
    writeFileSync(certFile(), b.cert); // key still belongs to a
    process.emit('SIGHUP');
    expect(skipped()).toBe(2);
    expect(await servedFingerprint(port)).toBe(fingerprintOf(a));

    writeFileSync(keyFile(), b.key);
    process.emit('SIGHUP');
    expect(skipped()).toBe(2);
    expect(await servedFingerprint(port)).toBe(fingerprintOf(b));
  });

  it('still picks up a renewed certificate after the certificate directory was deleted and re-created', async () => {
    const a = makeTestCert();
    const b = makeTestCert();
    install(a);
    const port = await start(true, { debounceMs: 50, checkIntervalMs: 150 });
    rmSync(dir, { recursive: true, force: true });
    await new Promise((r) => setTimeout(r, 300));
    mkdirSync(dir);
    await new Promise((r) => setTimeout(r, 500));
    // The old watch may be dead without any event (inotify drops it silently); what guarantees the
    // renewal is the periodic check, which re-reads the files and re-arms a watcher that reported an error.
    install(b);
    const served = await waitFor(() => servedFingerprint(port), (fp) => fp === fingerprintOf(b));
    expect(served).toBe(fingerprintOf(b));
  });

  it('repeats the expiry warning from the housekeeping timer', async () => {
    install(makeTestCert({ days: 5 }));
    const warn = vi.spyOn(logger, 'warn');
    await start(true, { debounceMs: 3_600_000, checkIntervalMs: 100 });
    const expiry = () => warn.mock.calls.filter((c) => String(c[1]).includes('TLS certificate expires in')).length;
    const atStart = expiry();
    expect(atStart).toBe(1);
    await waitFor(() => expiry(), (n) => n >= atStart + 2);
    expect(expiry()).toBeGreaterThanOrEqual(atStart + 2);
  });

  it('logs a server error after startup instead of leaving it unhandled', async () => {
    install(makeTestCert());
    const err = vi.spyOn(logger, 'error');
    await start(true, NO_WATCH);
    expect(() => server!.emit('error', new Error('late failure'))).not.toThrow();
    expect(err.mock.calls.some((c) => String(c[1]).includes('HTTPS server error'))).toBe(true);
  });

  it('stops reacting to SIGHUP once the server is closed', async () => {
    install(makeTestCert());
    const before = process.listenerCount('SIGHUP');
    await start(true);
    expect(process.listenerCount('SIGHUP')).toBe(before + 1);
    await new Promise<void>((resolve) => server!.close(() => resolve()));
    server = undefined;
    expect(process.listenerCount('SIGHUP')).toBe(before);
  });
});

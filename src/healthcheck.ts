/**
 * Container healthcheck: `node dist/healthcheck.js`.
 *
 * Probes the server's own /health over loopback. In TLS mode (MCP_TLS_CERT_FILE set) it uses
 * HTTPS and does not verify the certificate: a self-signed or internal-CA certificate would
 * otherwise fail the probe, and the probe only ever talks to 127.0.0.1 inside the container, so
 * there is no network path to protect. Never use this relaxed client for anything else.
 */

import http from 'node:http';
import https from 'node:https';
import { pathToFileURL } from 'node:url';

export interface HealthProbeOptions {
  port: number;
  tls: boolean;
  host?: string;
  timeoutMs?: number;
}

export function probeHealth(opts: HealthProbeOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const common = {
      host: opts.host ?? '127.0.0.1',
      port: opts.port,
      path: '/health',
      method: 'GET',
      timeout: opts.timeoutMs ?? 4000,
      agent: false as const,
    };
    const req = opts.tls
      ? https.request({ ...common, rejectUnauthorized: false })
      : http.request(common);
    req.on('response', (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(false));
    req.end();
  });
}

export function healthOptionsFromEnv(env: NodeJS.ProcessEnv): HealthProbeOptions {
  const port = Number.parseInt(env['MCP_PORT'] ?? '8080', 10);
  return {
    port: Number.isInteger(port) && port > 0 ? port : 8080,
    tls: !!env['MCP_TLS_CERT_FILE']?.trim(),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void probeHealth(healthOptionsFromEnv(process.env)).then((ok) => process.exit(ok ? 0 : 1));
}

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export interface TestCert {
  cert: string;
  key: string;
}

/** Generates a throwaway self-signed EC certificate for localhost/127.0.0.1 with the openssl CLI. */
export function makeTestCert(opts: { cn?: string; days?: number } = {}): TestCert {
  const dir = mkdtempSync(join(tmpdir(), 'mcp-tls-gen-'));
  try {
    execFileSync(
      'openssl',
      [
        'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
        '-keyout', join(dir, 'k.pem'), '-out', join(dir, 'c.pem'),
        '-subj', `/CN=${opts.cn ?? 'localhost'}`,
        '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1',
        '-days', String(opts.days ?? 30),
      ],
      { stdio: 'pipe' },
    );
    return { cert: readFileSync(join(dir, 'c.pem'), 'utf8'), key: readFileSync(join(dir, 'k.pem'), 'utf8') };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

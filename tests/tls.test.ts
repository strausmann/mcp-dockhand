import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  TlsConfigError,
  certificateExpiryWarning,
  describeCertificate,
  isLoopbackHost,
  loadTlsConfig,
  readTlsMaterial,
  shouldWarnPlaintextBearer,
} from '../src/tls.js';
import { encryptKey, makeTestCert } from './helpers/tls-fixtures.js';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'mcp-tls-unit-'));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('loadTlsConfig', () => {
  it('returns undefined when no TLS variable is set (HTTP mode unchanged)', () => {
    expect(loadTlsConfig({})).toBeUndefined();
    expect(loadTlsConfig({ MCP_TLS_CERT_FILE: '  ', MCP_TLS_KEY_FILE: '' })).toBeUndefined();
  });

  it('defaults the minimum version to TLSv1.2', () => {
    expect(loadTlsConfig({ MCP_TLS_CERT_FILE: '/c.pem', MCP_TLS_KEY_FILE: '/k.pem' })).toEqual({
      certFile: '/c.pem',
      keyFile: '/k.pem',
      minVersion: 'TLSv1.2',
    });
  });

  it('accepts TLSv1.3', () => {
    const cfg = loadTlsConfig({ MCP_TLS_CERT_FILE: '/c', MCP_TLS_KEY_FILE: '/k', MCP_TLS_MIN_VERSION: 'TLSv1.3' });
    expect(cfg?.minVersion).toBe('TLSv1.3');
  });

  it('rejects only the cert file, naming the missing variable (fail closed)', () => {
    expect(() => loadTlsConfig({ MCP_TLS_CERT_FILE: '/c.pem' })).toThrow(TlsConfigError);
    expect(() => loadTlsConfig({ MCP_TLS_CERT_FILE: '/c.pem' })).toThrow(/MCP_TLS_KEY_FILE/);
  });

  it('rejects only the key file, naming the missing variable (fail closed)', () => {
    expect(() => loadTlsConfig({ MCP_TLS_KEY_FILE: '/k.pem' })).toThrow(/MCP_TLS_CERT_FILE/);
  });

  it('rejects a min version below TLSv1.2 and unknown values', () => {
    for (const v of ['TLSv1.1', 'TLSv1', 'ssl3', 'tls1.2']) {
      expect(() => loadTlsConfig({ MCP_TLS_CERT_FILE: '/c', MCP_TLS_KEY_FILE: '/k', MCP_TLS_MIN_VERSION: v })).toThrow(
        /MCP_TLS_MIN_VERSION/,
      );
    }
  });

  it('rejects a min version without a cert/key pair instead of silently serving HTTP', () => {
    expect(() => loadTlsConfig({ MCP_TLS_MIN_VERSION: 'TLSv1.3' })).toThrow(TlsConfigError);
  });
});

describe('readTlsMaterial', () => {
  const base = (certFile: string, keyFile: string) => ({ certFile, keyFile, minVersion: 'TLSv1.2' as const });

  it('reads a valid pair', () => {
    const pair = makeTestCert();
    writeFileSync(join(dir, 'c.pem'), pair.cert);
    writeFileSync(join(dir, 'k.pem'), pair.key);
    const m = readTlsMaterial(base(join(dir, 'c.pem'), join(dir, 'k.pem')));
    expect(m.cert.toString()).toBe(pair.cert);
  });

  it('fails on a missing file without leaking contents', () => {
    expect(() => readTlsMaterial(base(join(dir, 'nope.pem'), join(dir, 'nope.key')))).toThrow(/MCP_TLS_CERT_FILE.*ENOENT/);
  });

  it('fails on a garbage cert file', () => {
    const pair = makeTestCert();
    writeFileSync(join(dir, 'c.pem'), 'not a certificate');
    writeFileSync(join(dir, 'k.pem'), pair.key);
    expect(() => readTlsMaterial(base(join(dir, 'c.pem'), join(dir, 'k.pem')))).toThrow(TlsConfigError);
  });

  it('fails closed on a passphrase-protected key (no passphrase is supported, no prompt)', () => {
    const pair = makeTestCert();
    writeFileSync(join(dir, 'c.pem'), pair.cert);
    writeFileSync(join(dir, 'k.pem'), encryptKey(pair.key, 'secret-pass'));
    let message = '';
    try {
      readTlsMaterial(base(join(dir, 'c.pem'), join(dir, 'k.pem')));
    } catch (error) {
      expect(error).toBeInstanceOf(TlsConfigError);
      message = (error as Error).message;
    }
    expect(message).toMatch(/not a valid, matching/);
    expect(message).not.toContain('secret-pass');
  });

  it('fails when the key does not belong to the certificate, and the error carries no key material', () => {
    const a = makeTestCert();
    const b = makeTestCert();
    writeFileSync(join(dir, 'c.pem'), a.cert);
    writeFileSync(join(dir, 'k.pem'), b.key);
    let message = '';
    try {
      readTlsMaterial(base(join(dir, 'c.pem'), join(dir, 'k.pem')));
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/matching/);
    expect(message).not.toContain('PRIVATE KEY');
  });
});

describe('certificate description and warnings', () => {
  it('reports subject, SAN, expiry and remaining days', () => {
    const info = describeCertificate(Buffer.from(makeTestCert({ cn: 'dock-mcp.test', days: 30 }).cert));
    expect(info.subject).toContain('CN=dock-mcp.test');
    expect(info.subjectAltName).toContain('DNS:localhost');
    expect(info.daysRemaining).toBeGreaterThanOrEqual(29);
    expect(info.daysRemaining).toBeLessThanOrEqual(30);
    expect(info.fingerprint256).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  });

  it('warns below 14 days, not at 30 days, and flags an expired certificate', () => {
    const cert = Buffer.from(makeTestCert({ days: 5 }).cert);
    expect(certificateExpiryWarning(describeCertificate(cert))).toMatch(/expires in [45] day/);
    expect(certificateExpiryWarning(describeCertificate(Buffer.from(makeTestCert({ days: 30 }).cert)))).toBeUndefined();
    const future = new Date(Date.now() + 60 * 86_400_000);
    expect(certificateExpiryWarning(describeCertificate(cert, future))).toMatch(/expired on/);
  });
});

describe('plaintext bearer warning', () => {
  it('warns for token + no TLS + non-loopback bind', () => {
    expect(shouldWarnPlaintextBearer({ tlsEnabled: false, host: '0.0.0.0', hasBearerToken: true })).toBe(true);
    expect(shouldWarnPlaintextBearer({ tlsEnabled: false, host: '192.168.1.5', hasBearerToken: true })).toBe(true);
  });
  it('stays quiet with TLS, on loopback, or without a token', () => {
    expect(shouldWarnPlaintextBearer({ tlsEnabled: true, host: '0.0.0.0', hasBearerToken: true })).toBe(false);
    expect(shouldWarnPlaintextBearer({ tlsEnabled: false, host: '127.0.0.1', hasBearerToken: true })).toBe(false);
    expect(shouldWarnPlaintextBearer({ tlsEnabled: false, host: '0.0.0.0', hasBearerToken: false })).toBe(false);
  });
  it('recognises loopback spellings', () => {
    for (const h of ['127.0.0.1', '127.1.2.3', 'localhost', '::1', '[::1]']) expect(isLoopbackHost(h)).toBe(true);
    for (const h of ['0.0.0.0', '::', '10.0.0.1', '127.example.com']) expect(isLoopbackHost(h)).toBe(false);
  });
});

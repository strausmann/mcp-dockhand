/**
 * Native HTTPS support (optional).
 *
 * `MCP_TLS_CERT_FILE` + `MCP_TLS_KEY_FILE` (PEM; the cert file may hold a chain) switch the
 * listener from plain HTTP to HTTPS. Neither set -> HTTP, unchanged. Exactly one set, or a file
 * that is unreadable or not a matching cert/key pair -> startup fails (fail closed): silently
 * falling back to HTTP would send the bearer token in plaintext on a deployment whose operator
 * believes it is encrypted.
 *
 * Certificates are re-read without a restart (see watchTlsFiles / reloadTlsContext), so a
 * renewed certificate (e.g. from an internal CA) takes effect for new connections.
 */

import { createSecureContext, type SecureVersion } from 'node:tls';
import type { Server as HttpsServer } from 'node:https';
import { readFileSync, watch, type FSWatcher } from 'node:fs';
import { X509Certificate } from 'node:crypto';
import { basename, dirname } from 'node:path';
import { isIP } from 'node:net';

export const TLS_EXPIRY_WARN_DAYS = 14;
const SUPPORTED_MIN_VERSIONS = ['TLSv1.2', 'TLSv1.3'] as const;

export class TlsConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TlsConfigError';
  }
}

export interface TlsConfig {
  certFile: string;
  keyFile: string;
  minVersion: SecureVersion;
}

export interface TlsMaterial {
  cert: Buffer;
  key: Buffer;
}

export interface CertificateInfo {
  subject: string;
  subjectAltName: string;
  validTo: string;
  fingerprint256: string;
  daysRemaining: number;
}

/** Returns undefined when TLS is not configured; throws TlsConfigError on a partial or bad setting. */
export function loadTlsConfig(env: NodeJS.ProcessEnv): TlsConfig | undefined {
  const certFile = env['MCP_TLS_CERT_FILE']?.trim() ?? '';
  const keyFile = env['MCP_TLS_KEY_FILE']?.trim() ?? '';
  const rawMin = env['MCP_TLS_MIN_VERSION']?.trim() ?? '';

  if (!certFile && !keyFile) {
    if (rawMin) {
      throw new TlsConfigError(
        'MCP_TLS_MIN_VERSION is set but MCP_TLS_CERT_FILE and MCP_TLS_KEY_FILE are not — refusing to start without TLS',
      );
    }
    return undefined;
  }
  if (!certFile || !keyFile) {
    throw new TlsConfigError(
      `MCP_TLS_CERT_FILE and MCP_TLS_KEY_FILE must be set together (missing: ${certFile ? 'MCP_TLS_KEY_FILE' : 'MCP_TLS_CERT_FILE'}) — refusing to fall back to plain HTTP`,
    );
  }
  const minVersion = (rawMin || 'TLSv1.2') as SecureVersion;
  if (!(SUPPORTED_MIN_VERSIONS as readonly string[]).includes(minVersion)) {
    throw new TlsConfigError(
      `MCP_TLS_MIN_VERSION must be one of ${SUPPORTED_MIN_VERSIONS.join(', ')} (got "${rawMin}")`,
    );
  }
  return { certFile, keyFile, minVersion };
}

/** Reads and validates the PEM pair. Never includes file contents in an error. */
export function readTlsMaterial(config: TlsConfig): TlsMaterial {
  let cert: Buffer;
  let key: Buffer;
  try {
    cert = readFileSync(config.certFile);
  } catch (error) {
    throw new TlsConfigError(`cannot read MCP_TLS_CERT_FILE (${config.certFile}): ${errorCode(error)}`);
  }
  try {
    key = readFileSync(config.keyFile);
  } catch (error) {
    throw new TlsConfigError(`cannot read MCP_TLS_KEY_FILE (${config.keyFile}): ${errorCode(error)}`);
  }
  try {
    // Throws on malformed PEM and on a key that does not belong to the certificate.
    createSecureContext({ cert, key, minVersion: config.minVersion });
    new X509Certificate(cert);
  } catch (error) {
    throw new TlsConfigError(
      `MCP_TLS_CERT_FILE / MCP_TLS_KEY_FILE are not a valid, matching PEM certificate and key: ${errorCode(error)}`,
    );
  }
  return { cert, key };
}

function errorCode(error: unknown): string {
  const code = (error as { code?: unknown })?.code;
  if (typeof code === 'string') return code;
  return error instanceof Error ? error.message.split('\n')[0]! : 'unknown error';
}

export function describeCertificate(cert: Buffer, now: Date = new Date()): CertificateInfo {
  const x509 = new X509Certificate(cert);
  return {
    subject: x509.subject.replace(/\n/g, ', '),
    subjectAltName: x509.subjectAltName ?? '',
    validTo: new Date(x509.validTo).toISOString(),
    fingerprint256: x509.fingerprint256,
    daysRemaining: Math.floor((new Date(x509.validTo).getTime() - now.getTime()) / 86_400_000),
  };
}

/** Warning text when the certificate is expired or expires within the warning window, else undefined. */
export function certificateExpiryWarning(info: CertificateInfo): string | undefined {
  if (info.daysRemaining < 0) return `TLS certificate expired on ${info.validTo}`;
  if (info.daysRemaining < TLS_EXPIRY_WARN_DAYS) {
    return `TLS certificate expires in ${info.daysRemaining} day(s) (${info.validTo})`;
  }
  return undefined;
}

export function isLoopbackHost(host: string): boolean {
  const h = host.replace(/^\[|\]$/g, '').toLowerCase();
  if (h === 'localhost' || h === '::1') return true;
  return isIP(h) === 4 && h.startsWith('127.');
}

/** True when a bearer token would travel over plaintext HTTP on a non-loopback bind. */
export function shouldWarnPlaintextBearer(opts: { tlsEnabled: boolean; host: string; hasBearerToken: boolean }): boolean {
  return !opts.tlsEnabled && opts.hasBearerToken && !isLoopbackHost(opts.host);
}

export interface TlsLog {
  info(obj: Record<string, unknown>, msg: string): void;
  warn(obj: Record<string, unknown>, msg: string): void;
}

/**
 * Re-reads the pair and swaps it into the live server. An invalid pair (e.g. cert replaced but
 * key not yet, or a truncated write) keeps the previous context and logs a warning.
 * Returns true only if a new context was installed.
 */
export function reloadTlsContext(
  server: HttpsServer,
  config: TlsConfig,
  current: { cert: Buffer; key: Buffer },
  log: TlsLog,
): boolean {
  let material: TlsMaterial;
  try {
    material = readTlsMaterial(config);
  } catch (error) {
    log.warn(
      { component: 'tls', reason: error instanceof Error ? error.message : 'unknown' },
      'TLS reload skipped: new certificate/key not usable, keeping the previous certificate',
    );
    return false;
  }
  if (material.cert.equals(current.cert) && material.key.equals(current.key)) return false;
  server.setSecureContext({ cert: material.cert, key: material.key, minVersion: config.minVersion });
  current.cert = material.cert;
  current.key = material.key;
  const info = describeCertificate(material.cert);
  log.info(
    { component: 'tls', subject: info.subject, san: info.subjectAltName, validTo: info.validTo, fingerprint256: info.fingerprint256 },
    'TLS certificate reloaded',
  );
  const warning = certificateExpiryWarning(info);
  if (warning) log.warn({ component: 'tls', validTo: info.validTo }, warning);
  return true;
}

export interface TlsWatchOptions {
  /** Delay between the last file event and the reload. Default 500 ms. */
  debounceMs?: number;
  /** Period of the housekeeping check (expiry warning, reload retry, watcher re-arm). Default 24 h. */
  checkIntervalMs?: number;
}

/**
 * Reloads on file changes and on SIGHUP, and once a day re-checks expiry, retries a reload and
 * re-arms watchers that died. Watches the parent directories (filtered by file name) rather than
 * the files: renewal tools replace files by rename (and Kubernetes/Docker secrets swap a
 * symlink), which would orphan a watch on the old inode. A directory that is deleted and
 * re-created can kill its watch without any event; the housekeeping check re-reads the files
 * regardless (and re-arms a watcher that reported an error or close), so a renewal is picked up
 * at the latest at the next check. SIGHUP works at any time.
 * Returns a disposer.
 */
export function watchTlsFiles(
  server: HttpsServer,
  config: TlsConfig,
  current: { cert: Buffer; key: Buffer },
  log: TlsLog,
  opts: TlsWatchOptions = {},
): () => void {
  const debounceMs = opts.debounceMs ?? 500;
  const checkIntervalMs = opts.checkIntervalMs ?? 86_400_000;
  let timer: NodeJS.Timeout | undefined;
  const trigger = (): void => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      reloadTlsContext(server, config, current, log);
    }, debounceMs);
    timer.unref();
  };

  const dirs = new Map<string, Set<string>>();
  for (const file of [config.certFile, config.keyFile]) {
    const dir = dirname(file);
    dirs.set(dir, (dirs.get(dir) ?? new Set()).add(basename(file)));
  }
  const watchers = new Map<string, FSWatcher>();
  const arm = (dir: string, names: Set<string>): void => {
    if (watchers.has(dir)) return;
    try {
      const watcher = watch(dir, (_event, filename) => {
        // filename can be null on some platforms; a symlink swap shows up under another name
        // (e.g. "..data"), so react to anything in the directory — reload is cheap and idempotent.
        if (filename === null || names.has(filename.toString()) || filename.toString().startsWith('..')) trigger();
      });
      const drop = (): void => {
        if (watchers.get(dir) === watcher) watchers.delete(dir);
        watcher.close();
      };
      watcher.on('error', (error) => {
        log.warn({ component: 'tls', dir, reason: errorCode(error) }, 'TLS file watcher error; will re-arm, SIGHUP also reloads');
        drop();
      });
      watcher.on('close', drop);
      watchers.set(dir, watcher);
    } catch (error) {
      log.warn({ component: 'tls', dir, reason: errorCode(error) }, 'cannot watch TLS directory; will retry, SIGHUP also reloads');
    }
  };
  for (const [dir, names] of dirs) arm(dir, names);

  const housekeeping = setInterval(() => {
    for (const [dir, names] of dirs) arm(dir, names);
    reloadTlsContext(server, config, current, log);
    const warning = certificateExpiryWarning(describeCertificate(current.cert));
    if (warning) log.warn({ component: 'tls' }, warning);
  }, checkIntervalMs);
  housekeeping.unref();

  const onSighup = (): void => {
    clearTimeout(timer);
    reloadTlsContext(server, config, current, log);
  };
  process.on('SIGHUP', onSighup);

  return () => {
    clearTimeout(timer);
    clearInterval(housekeeping);
    for (const w of [...watchers.values()]) w.close();
    process.off('SIGHUP', onSighup);
  };
}

/**
 * MCP Server setup with Streamable HTTP transport.
 *
 * Each stateful MCP session gets its own McpServer instance while all sessions
 * share a single DockhandClient (and its auth cookie). Session resource usage is
 * bounded through configurable inactivity cleanup and an optional LRU cap.
 */

import type { Server as HttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express from 'express';
import type { Request, Response } from 'express';
import { DockhandClient } from './client/dockhand-client.js';
import { registerAllTools } from './tools/index.js';
import {
  createBearerAuthGuard,
  createHostOriginGuard,
  getTransportSecurityConfig,
  isHostOriginEnforcementActive,
} from './auth/transport-guard.js';
import {
  beginFoundingSession,
  completeFoundingSession,
  getSessionLifecycleConfig,
  removeSessionEntry,
  selectOldestIdleSession,
} from './session-lifecycle.js';
import { getRequestBodyLimitConfig } from './request-body-limit.js';
import type { DockhandConfig } from './types/dockhand.js';
import { describeThrown, logger } from './utils/logger.js';
import { extendLogContext, log } from './utils/log-context.js';
import { createAccessLogMiddleware } from './utils/access-log-middleware.js';
import { parseTrustedProxies } from './utils/client-ip.js';
import {
  certificateExpiryWarning,
  describeCertificate,
  loadTlsConfig,
  readTlsMaterial,
  shouldWarnPlaintextBearer,
  watchTlsFiles,
  type TlsConfig,
  type TlsWatchOptions,
} from './tls.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };

export interface ServerConfig {
  dockhand: DockhandConfig;
  port: number;
  host?: string;
  /** Overrides MCP_TLS_* from the environment (tests). Omitted -> read from the environment. */
  tls?: TlsConfig;
  /** Reload timing; a test hook, production uses the defaults. */
  tlsWatch?: TlsWatchOptions;
}

interface SessionEntry {
  server: McpServer;
  transport: StreamableHTTPServerTransport;
  lastActivity: number;
  activeRequests: number;
}

function createMcpServer(client: DockhandClient): McpServer {
  const server = new McpServer({
    name: 'mcp-dockhand',
    version: pkg.version,
  });
  registerAllTools(server, client);
  return server;
}

export async function createServer(config: ServerConfig): Promise<HttpServer> {
  // Resolved first so a bad TLS setting aborts startup before anything else is built (fail closed).
  const tlsConfig = config.tls ?? loadTlsConfig(process.env);
  const tlsMaterial = tlsConfig ? readTlsMaterial(tlsConfig) : undefined;
  const client = new DockhandClient(config.dockhand);
  const lifecycle = getSessionLifecycleConfig();
  const security = getTransportSecurityConfig(config.port);
  const hostOriginEnforced = isHostOriginEnforcementActive(security);
  if (!hostOriginEnforced && !security.authToken) {
    logger.warn(
      { component: 'security' },
      '/mcp has no Host/Origin allowlist (MCP_ALLOWED_HOSTS) and no bearer token (MCP_AUTH_TOKEN) ' +
        'configured — it accepts requests from any reachable client with no checks at all. This is the ' +
        'compatible default; set MCP_ALLOWED_HOSTS (DNS-rebinding protection) and MCP_AUTH_TOKEN ' +
        '("Authorization: Bearer <token>") once this endpoint is reachable beyond loopback.',
    );
  }
  const app = express();

  const trustedProxies = parseTrustedProxies(process.env['TRUSTED_PROXIES']);
  for (const warning of trustedProxies.warnings) {
    logger.warn({ component: 'config' }, warning);
  }
  // Registered ahead of the Host/Origin and bearer guards below (deliberately —
  // see the comment at their registration) so a rejected request still produces
  // an access line: a 401 on /mcp means someone is guessing the token, a 403
  // means a DNS-rebinding attempt, and both are the lines an operator most wants.
  app.use(createAccessLogMiddleware(trustedProxies));

  // And ahead of express.json() for the same reason, which is less obvious: a body
  // parser rejects a malformed or oversized payload by calling next(err), and that
  // skips every remaining non-error middleware. Registered the other way round, this
  // middleware never runs for such a request at all — so it never attaches its
  // res.on('finish') handler, and a 400 or a 413 produces no access line whatsoever.
  // Malformed-payload probing is exactly what CrowdSec is here to see.
  //
  // express.json() itself is registered further down, scoped to '/mcp' and AFTER the
  // Host/Origin and bearer guards — see the comment there (Codex review, PR #251, P1)
  // for why it must never run ahead of them.

  const sessions = new Map<string, SessionEntry>();
  let pendingSessions = 0;
  let capacityGate: Promise<void> = Promise.resolve();

  app.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      server: 'mcp-dockhand',
      version: pkg.version,
      sessions: {
        active: sessions.size,
        pending: pendingSessions,
        max: lifecycle.maxSessions === 0 ? null : lifecycle.maxSessions,
        ttlSeconds: lifecycle.inactivityTimeoutMs / 1000,
        cleanupIntervalSeconds: lifecycle.cleanupIntervalMs / 1000,
      },
    });
  });

  async function removeSession(sessionId: string, reason: string): Promise<void> {
    const entry = sessions.get(sessionId);
    if (!entry) return;
    await removeSessionEntry(sessions, sessionId, entry, reason);
  }

  async function handleExistingSession(
    entry: SessionEntry,
    req: Request,
    res: Response,
    body?: unknown,
  ): Promise<void> {
    entry.activeRequests += 1;
    entry.lastActivity = Date.now();
    try {
      await entry.transport.handleRequest(req, res, body);
    } finally {
      entry.activeRequests = Math.max(0, entry.activeRequests - 1);
      entry.lastActivity = Date.now();
    }
  }

  async function reserveSessionSlot(): Promise<boolean> {
    let releaseGate!: () => void;
    const previousGate = capacityGate;
    capacityGate = new Promise<void>((resolve) => {
      releaseGate = resolve;
    });

    await previousGate;
    try {
      if (lifecycle.maxSessions !== 0 && sessions.size + pendingSessions >= lifecycle.maxSessions) {
        const candidate = selectOldestIdleSession(sessions);
        if (!candidate) return false;
        log().warn(
          { component: 'session', sid: candidate, maxSessions: lifecycle.maxSessions },
          'capacity reached; evicting idle session',
        );
        await removeSession(candidate, 'capacity eviction');
      }

      if (lifecycle.maxSessions !== 0 && sessions.size + pendingSessions >= lifecycle.maxSessions) {
        return false;
      }

      pendingSessions += 1;
      return true;
    } finally {
      releaseGate();
    }
  }

  function releasePendingSessionSlot(): void {
    pendingSessions = Math.max(0, pendingSessions - 1);
  }

  const cleanupInterval = setInterval(() => {
    void (async () => {
      const now = Date.now();
      for (const [sessionId, entry] of sessions) {
        if (entry.activeRequests !== 0) continue;
        if (now - entry.lastActivity > lifecycle.inactivityTimeoutMs) {
          logger.info({ component: 'session', sid: sessionId }, 'session timed out after inactivity');
          await removeSession(sessionId, 'inactivity timeout');
        }
      }
    })();
  }, lifecycle.cleanupIntervalMs);
  cleanupInterval.unref();

  // DNS-rebinding protection (Host/Origin allowlist) and the opt-in bearer
  // token guard the whole /mcp surface (POST/GET/DELETE) — registered ahead
  // of the route handlers below so a rejected request never reaches session
  // lookup or the MCP SDK transport. See src/auth/transport-guard.ts.
  //
  // The Host/Origin guard is only *registered* when the operator opted in
  // (MCP_ALLOWED_HOSTS and/or MCP_ALLOWED_ORIGINS set): with neither set,
  // omitting the middleware entirely reproduces the pre-existing behavior
  // exactly, rather than relying on an always-registered guard that happens
  // to no-op on empty allowlists. createBearerAuthGuard is always
  // registered — it is already a no-op when no token is configured.
  if (hostOriginEnforced) {
    app.use('/mcp', createHostOriginGuard(security.allowedHosts, security.allowedOrigins));
  }
  app.use('/mcp', createBearerAuthGuard(security.authToken));

  // Body parsing is registered here — scoped to '/mcp' and AFTER both guards above,
  // never before them (Codex review, PR #251, P1). Both guards inspect only headers
  // (Host, Origin, Authorization), never the body, so nothing is lost by parsing the
  // body after they run; what is gained is that a request the guards would reject
  // never gets its body buffered at all.
  //
  // This used to be a single `app.use(express.json(...))` registered ahead of the
  // guards (and ahead of everything else, right after the access-log middleware).
  // That ordering meant an UNAUTHENTICATED caller — one with no valid bearer token,
  // or with a Host/Origin the operator never allowed — could still make this process
  // buffer up to `requestBodyLimit.maxRequestBodyBytes` (100 MB by default,
  // operator-raisable via MCP_MAX_REQUEST_BODY_BYTES, see request-body-limit.ts) of
  // request body before either guard ever ran: express.json() parses (and therefore
  // fully buffers) the body before calling next(), and next() is what invokes the
  // next middleware in the chain — which was the guard. A caller with no credentials
  // at all could repeat that against every reachable connection and exhaust memory —
  // a DoS available to a fully unauthenticated client, defeating the point of
  // MCP_AUTH_TOKEN. Registering the parser after the guards (and scoped to only the
  // path that needs a JSON body — /health is GET, no body) closes that: a request
  // without a valid token is now rejected by createBearerAuthGuard reading only the
  // Authorization header, before a single byte of the body is parsed.
  const requestBodyLimit = getRequestBodyLimitConfig();
  for (const warning of requestBodyLimit.warnings) {
    logger.warn({ component: 'config' }, warning);
  }
  app.use('/mcp', express.json({ limit: requestBodyLimit.maxRequestBodyBytes }));

  app.post('/mcp', async (req: Request, res: Response) => {
    try {
      const sessionId = req.headers['mcp-session-id'] as string | undefined;

      if (sessionId) {
        const entry = sessions.get(sessionId);
        if (!entry) {
          res.status(404).json({ error: 'Session not found or expired' });
          return;
        }
        await handleExistingSession(entry, req, res, req.body);
        return;
      }

      if (!(await reserveSessionSlot())) {
        res.setHeader('Retry-After', '1');
        res.status(503).json({ error: 'MCP session capacity reached; retry shortly' });
        return;
      }

      let initializedSessionId: string | undefined;
      let server: McpServer | undefined;
      let transport: StreamableHTTPServerTransport | undefined;
      try {
        transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => crypto.randomUUID(),
          // Defense-in-depth, mirroring the opt-in Express guard above: only
          // enabled when the operator actually configured an allowlist, so
          // an unconfigured deployment sees the SDK's own compatible
          // default (false) unchanged. The SDK marks these transport-level
          // options @deprecated in favor of external middleware, but
          // passing them costs nothing and covers any future call path that
          // bypasses the Express middleware chain.
          enableDnsRebindingProtection: hostOriginEnforced,
          allowedHosts: security.allowedHosts,
          allowedOrigins: security.allowedOrigins,
          onsessioninitialized: (id) => {
            initializedSessionId = id;
            // Mark the session busy (activeRequests: 1) immediately: the
            // founding transport.handleRequest(...) call below is still in
            // flight for this very session, and until it resolves the
            // session must not be a candidate for capacity eviction (see
            // selectOldestIdleSession / reserveSessionSlot).
            beginFoundingSession(sessions, id, { server: server!, transport: transport! });
            // The founding request arrives without an mcp-session-id header, so its
            // access line and every line it logs would read sid=- while being the
            // request that created the session. Backfilling it here ties the two
            // together: the access line is written on 'finish', long after this runs.
            extendLogContext({ sid: id });
            log().info({ component: 'session', sid: id, active: sessions.size }, 'session created');
          },
        });

        transport.onclose = () => {
          const sid = [...sessions.entries()].find(([, entry]) => entry.transport === transport)?.[0];
          if (sid) {
            sessions.delete(sid);
            log().info({ component: 'session', sid, active: sessions.size }, 'session transport closed');
          }
        };

        server = createMcpServer(client);
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);

        // The founding request has now been fully served; release the busy
        // marker so normal idle-eviction/inactivity-timeout accounting takes
        // back over for this session.
        if (initializedSessionId) {
          completeFoundingSession(sessions, initializedSessionId);
        }
      } catch (error) {
        if (initializedSessionId) {
          await removeSession(initializedSessionId, 'initialization failure');
        } else if (server) {
          try {
            await server.close();
          } catch {
            // Best-effort cleanup for a failed initialization.
          }
        }
        throw error;
      } finally {
        releasePendingSessionSlot();
      }
    } catch (error) {
      log().error({ component: 'server', err: error }, 'error handling MCP request');
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  });

  app.get('/mcp', async (req: Request, res: Response) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId) {
      res.status(400).json({ error: 'Missing session ID' });
      return;
    }
    const entry = sessions.get(sessionId);
    if (!entry) {
      res.status(404).json({ error: 'Session not found or expired' });
      return;
    }
    await handleExistingSession(entry, req, res);
  });

  app.delete('/mcp', async (req: Request, res: Response) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId) {
      res.status(400).json({ error: 'Missing session ID' });
      return;
    }
    const entry = sessions.get(sessionId);
    if (!entry) {
      res.status(404).json({ error: 'Session not found or expired' });
      return;
    }

    await handleExistingSession(entry, req, res);
    // Use the entry captured above rather than removeSession(sessionId, ...)
    // (which would re-look-up via sessions.get(sessionId)): the SDK's own
    // DELETE handling inside handleExistingSession() calls
    // transport.close() internally, firing transport.onclose, which already
    // deletes the map entry before we get here. A lookup-based removal would
    // then silently no-op and skip server.close() + the removal log.
    await removeSessionEntry(sessions, sessionId, entry, 'client delete');
  });

  const host = config.host || '0.0.0.0';
  const scheme = tlsConfig ? 'https' : 'http';
  return await new Promise<HttpServer>((resolve, reject) => {
    const onListening = (): void => {
      logger.info(
        {
          component: 'server',
          version: pkg.version,
          host,
          port: config.port,
          protocol: scheme,
          dockhandUrl: config.dockhand.url,
          health: `${scheme}://localhost:${config.port}/health`,
          mcp: `${scheme}://localhost:${config.port}/mcp`,
          logLevel: logger.level,
          trustedProxies: trustedProxies.isEmpty ? 'none' : 'configured',
        },
        'MCP Dockhand server listening',
      );
      if (tlsConfig && tlsMaterial) {
        const info = describeCertificate(tlsMaterial.cert);
        logger.info(
          {
            component: 'tls',
            minVersion: tlsConfig.minVersion,
            subject: info.subject,
            san: info.subjectAltName,
            validTo: info.validTo,
            daysRemaining: info.daysRemaining,
            fingerprint256: info.fingerprint256,
          },
          'TLS enabled',
        );
        const expiry = certificateExpiryWarning(info);
        if (expiry) logger.warn({ component: 'tls', validTo: info.validTo }, expiry);
      }
      if (shouldWarnPlaintextBearer({ tlsEnabled: !!tlsConfig, host, hasBearerToken: !!security.authToken })) {
        logger.warn(
          { component: 'security' },
          'bearer token over plaintext HTTP: MCP_AUTH_TOKEN is set but the listener is not loopback-only and TLS is ' +
            'off (set MCP_TLS_CERT_FILE and MCP_TLS_KEY_FILE, or terminate TLS in front of this server)',
        );
      }
      logger.info(
        {
          component: 'session',
          ttlSeconds: lifecycle.inactivityTimeoutMs / 1000,
          cleanupIntervalSeconds: lifecycle.cleanupIntervalMs / 1000,
          maxSessions: lifecycle.maxSessions === 0 ? 'unlimited' : lifecycle.maxSessions,
        },
        'session lifecycle configured',
      );
      resolve(httpServer);
    };

    let httpServer: HttpServer;
    if (tlsConfig && tlsMaterial) {
      const httpsServer = createHttpsServer(
        { cert: tlsMaterial.cert, key: tlsMaterial.key, minVersion: tlsConfig.minVersion },
        app,
      );
      const stopWatching = watchTlsFiles(httpsServer, tlsConfig, { cert: tlsMaterial.cert, key: tlsMaterial.key }, logger, config.tlsWatch);
      httpsServer.on('close', stopWatching);
      httpServer = httpsServer;
      const onStartupError = (error: Error): void => {
        stopWatching();
        reject(error);
      };
      httpServer.once('error', onStartupError);
      httpServer.once('listening', () => {
        // Past startup: a later server error must be logged, not left to crash as unhandled.
        httpServer.off('error', onStartupError);
        httpServer.on('error', (error) => {
          logger.error({ component: 'server', ...describeThrown(error) }, 'HTTPS server error');
        });
      });
      httpServer.listen(config.port, host, onListening);
    } else {
      httpServer = app.listen(config.port, host, onListening);
    }
  });
}

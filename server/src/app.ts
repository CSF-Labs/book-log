import Fastify from 'fastify';
import staticFiles from '@fastify/static';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import type { DatabaseSync } from 'node:sqlite';
import { booksRoutes } from './routes/books.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Options for building the Fastify application.
 */
interface BuildAppOptions {
  db: DatabaseSync;
  serveClient?: boolean;
  testMode?: boolean;
  logger?: boolean;
}

/**
 * Builds and configures a Fastify application with book management API routes.
 *
 * Sets up REST endpoints for listing, creating, reading, updating, and deleting books.
 * Optionally serves the client frontend and enables a test reset endpoint.
 *
 * @async
 * @param {BuildAppOptions} [opts={}] - Configuration object
 * @returns {Promise<FastifyInstance>} Configured Fastify instance
 */
export async function buildApp(
  opts: BuildAppOptions = {} as BuildAppOptions,
): Promise<FastifyInstance> {
  const { db, serveClient = false, testMode = false } = opts;
  const fastify = Fastify({ logger: opts.logger ?? false });

  /**
   * GET /health — Health check endpoint.
   */
  fastify.get('/health', async () => ({ ok: true }));

  /**
   * Register all book routes via the Fastify plugin system.
   */
  await fastify.register(booksRoutes, { db, testMode });

  /**
   * Serve client SPA — wildcard route catches all unmapped paths and serves index.html.
   */
  if (serveClient) {
    await fastify.register(staticFiles, {
      root: join(__dirname, '../../client/dist'),
      prefix: '/',
      wildcard: false,
    });
    fastify.get('/*', (req: FastifyRequest, reply: FastifyReply) => reply.sendFile('index.html'));
  }

  return fastify;
}

/**
 * Re-exports buildDb from the db module for convenience.
 */
export { buildDb } from './db/index.js';

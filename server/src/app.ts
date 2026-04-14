import Fastify from 'fastify';
import staticFiles from '@fastify/static';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'fs';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Book record returned from the database.
 */
interface Book {
  id: number;
  title: string;
  author: string;
  completed_at: string | null;
  rating: number | null;
  page_count: number | null;
  genre: string | null;
  created_at: string;
}

/**
 * Book input for create/update operations.
 */
interface BookInput {
  title: string;
  author: string;
  completed_at?: string | null;
  rating?: number | null;
  page_count?: number | null;
  genre?: string | null;
}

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
 * Initializes a SQLite database with the books table schema.
 *
 * Creates the data directory if needed and sets up the books table
 * with columns for title, author, completion date, rating, pages, and genre.
 *
 * @param {string} [dbPath=':memory:'] - Path to database file, or ':memory:' for in-memory DB
 * @returns {DatabaseSync} Initialized database instance
 */
export function buildDb(dbPath: string = ':memory:'): DatabaseSync {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      completed_at TEXT,
      rating INTEGER CHECK (rating >= 1 AND rating <= 5),
      page_count INTEGER,
      genre TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  return db;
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
   * GET /api/books — List all books, sorted by completion date.
   */
  fastify.get('/api/books', async () => {
    return db
      .prepare(
        `
      SELECT * FROM books
      ORDER BY
        CASE WHEN completed_at IS NULL THEN 1 ELSE 0 END,
        completed_at DESC,
        created_at DESC
    `,
      )
      .all() as unknown as Book[];
  });

  /**
   * GET /api/books/:id — Get a single book by ID.
   */
  fastify.get<{ Params: { id: string } }>(
    '/api/books/:id',
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as unknown as
        | Book
        | undefined;
      if (!book) return reply.code(404).send({ error: 'Not found' });
      return book;
    },
  );

  /**
   * POST /api/books — Create a new book.
   *
   * Request body schema:
   * - title (required, string)
   * - author (required, string)
   * - completed_at (optional, string date)
   * - rating (optional, 1–5)
   * - page_count (optional, positive integer)
   * - genre (optional, string)
   */
  fastify.post<{ Body: BookInput }>(
    '/api/books',
    {
      schema: {
        body: {
          type: 'object',
          required: ['title', 'author'],
          properties: {
            title: { type: 'string', minLength: 1 },
            author: { type: 'string', minLength: 1 },
            completed_at: { type: 'string', nullable: true },
            rating: { type: 'integer', minimum: 1, maximum: 5, nullable: true },
            page_count: { type: 'integer', minimum: 1, nullable: true },
            genre: { type: 'string', nullable: true },
          },
        },
      },
    },
    async (req: FastifyRequest<{ Body: BookInput }>, reply: FastifyReply) => {
      const { title, author, completed_at, rating, page_count, genre } = req.body;
      const result = db
        .prepare(
          `
        INSERT INTO books (title, author, completed_at, rating, page_count, genre)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
        )
        .run(
          title,
          author,
          completed_at ?? null,
          rating ?? null,
          page_count ?? null,
          genre ?? null,
        );
      return reply
        .code(201)
        .send(
          db
            .prepare('SELECT * FROM books WHERE id = ?')
            .get(result.lastInsertRowid) as unknown as Book,
        );
    },
  );

  /**
   * PATCH /api/books/:id — Update a book.
   *
   * Accepts partial updates. Only provided fields are updated.
   */
  fastify.patch<{ Params: { id: string }; Body: Partial<BookInput> }>(
    '/api/books/:id',
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: Partial<BookInput> }>,
      reply: FastifyReply,
    ) => {
      const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as unknown as
        | Book
        | undefined;
      if (!book) return reply.code(404).send({ error: 'Not found' });

      const fields: Array<keyof BookInput> = [
        'title',
        'author',
        'completed_at',
        'rating',
        'page_count',
        'genre',
      ];
      const updates: Record<string, unknown> = {};
      for (const f of fields) {
        if (f in req.body) updates[f] = req.body[f];
      }
      if (Object.keys(updates).length === 0) return book;

      const setClauses = Object.keys(updates)
        .map((k) => `${k} = ?`)
        .join(', ');
      db.prepare(`UPDATE books SET ${setClauses} WHERE id = ?`).run(
        ...(Object.values(updates) as any[]),
        req.params.id,
      );
      return db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as unknown as Book;
    },
  );

  /**
   * DELETE /api/books/:id — Delete a book.
   */
  fastify.delete<{ Params: { id: string } }>(
    '/api/books/:id',
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const result = db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
      if (result.changes === 0) return reply.code(404).send({ error: 'Not found' });
      return reply.code(204).send();
    },
  );

  /**
   * DELETE /api/test-reset — Wipe all books (test endpoint only).
   *
   * Only available when testMode is true. Used by e2e tests to reset state between tests.
   */
  if (testMode) {
    fastify.delete('/api/test-reset', async (req: FastifyRequest, reply: FastifyReply) => {
      db.exec('DELETE FROM books');
      return reply.code(204).send();
    });
  }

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

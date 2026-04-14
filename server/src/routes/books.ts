import type { DatabaseSync } from 'node:sqlite';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import type { IBook, IBookInput } from '../models/index.js';

/**
 * Options for the books routes plugin.
 */
interface BooksRouteOptions {
  db: DatabaseSync;
  testMode?: boolean;
}

/**
 * Fastify plugin that registers all book management routes.
 *
 * Provides REST endpoints for listing, reading, creating, updating, and deleting books.
 * Optionally enables a test-only reset endpoint.
 *
 * @async
 * @param {FastifyInstance} fastify - Fastify instance
 * @param {BooksRouteOptions} opts - Plugin options (db instance, testMode flag)
 * @returns {Promise<void>}
 */
export async function booksRoutes(
  fastify: FastifyInstance,
  opts: BooksRouteOptions,
): Promise<void> {
  const { db, testMode = false } = opts;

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
      .all() as unknown as IBook[];
  });

  /**
   * GET /api/books/:id — Get a single book by ID.
   */
  fastify.get<{ Params: { id: string } }>(
    '/api/books/:id',
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as unknown as
        | IBook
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
   * - completed_at (optional, string date or null)
   * - rating (optional, 1–5 or null)
   * - page_count (optional, positive integer or null)
   * - genre (optional, string or null)
   */
  fastify.post<{ Body: IBookInput }>(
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
    async (req: FastifyRequest<{ Body: IBookInput }>, reply: FastifyReply) => {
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
            .get(result.lastInsertRowid) as unknown as IBook,
        );
    },
  );

  /**
   * PATCH /api/books/:id — Update a book.
   *
   * Accepts partial updates. Only provided fields are updated.
   */
  fastify.patch<{ Params: { id: string }; Body: Partial<IBookInput> }>(
    '/api/books/:id',
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: Partial<IBookInput> }>,
      reply: FastifyReply,
    ) => {
      const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as unknown as
        | IBook
        | undefined;
      if (!book) return reply.code(404).send({ error: 'Not found' });

      const fields: Array<keyof IBookInput> = [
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
      return db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as unknown as IBook;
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
}

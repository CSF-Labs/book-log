import Fastify from 'fastify'
import staticFiles from '@fastify/static'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))

export function buildDb(dbPath = ':memory:') {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true })
  }
  const db = new DatabaseSync(dbPath)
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
  `)
  return db
}

export async function buildApp(opts = {}) {
  const { db, serveClient = false, testMode = false } = opts
  const fastify = Fastify({ logger: opts.logger ?? false })

  // Inline routes so they use the injected db
  fastify.get('/health', async () => ({ ok: true }))

  fastify.get('/api/books', async () => {
    return db.prepare(`
      SELECT * FROM books
      ORDER BY
        CASE WHEN completed_at IS NULL THEN 1 ELSE 0 END,
        completed_at DESC,
        created_at DESC
    `).all()
  })

  fastify.get('/api/books/:id', async (req, reply) => {
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id)
    if (!book) return reply.code(404).send({ error: 'Not found' })
    return book
  })

  fastify.post('/api/books', {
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
          genre: { type: 'string', nullable: true }
        }
      }
    }
  }, async (req, reply) => {
    const { title, author, completed_at, rating, page_count, genre } = req.body
    const result = db.prepare(`
      INSERT INTO books (title, author, completed_at, rating, page_count, genre)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(title, author, completed_at ?? null, rating ?? null, page_count ?? null, genre ?? null)
    return reply.code(201).send(
      db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid)
    )
  })

  fastify.patch('/api/books/:id', async (req, reply) => {
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id)
    if (!book) return reply.code(404).send({ error: 'Not found' })

    const fields = ['title', 'author', 'completed_at', 'rating', 'page_count', 'genre']
    const updates = {}
    for (const f of fields) {
      if (f in req.body) updates[f] = req.body[f]
    }
    if (Object.keys(updates).length === 0) return book

    const setClauses = Object.keys(updates).map(k => `${k} = ?`).join(', ')
    db.prepare(`UPDATE books SET ${setClauses} WHERE id = ?`)
      .run(...Object.values(updates), req.params.id)
    return db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id)
  })

  fastify.delete('/api/books/:id', async (req, reply) => {
    const result = db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id)
    if (result.changes === 0) return reply.code(404).send({ error: 'Not found' })
    return reply.code(204).send()
  })

  if (testMode) {
    // Wipe all books — used by Playwright beforeEach
    fastify.delete('/api/test-reset', async (req, reply) => {
      db.exec('DELETE FROM books')
      return reply.code(204).send()
    })
  }

  if (serveClient) {
    await fastify.register(staticFiles, {
      root: join(__dirname, '../../client/dist'),
      prefix: '/',
      wildcard: false
    })
    fastify.get('/*', (req, reply) => reply.sendFile('index.html'))
  }

  return fastify
}

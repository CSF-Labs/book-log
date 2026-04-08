import db from '../db.js'

export default async function booksRoutes(fastify) {
  // GET /books — list all, sorted by completion date desc
  fastify.get('/books', async () => {
    return db.prepare(`
      SELECT * FROM books
      ORDER BY
        CASE WHEN completed_at IS NULL THEN 1 ELSE 0 END,
        completed_at DESC,
        created_at DESC
    `).all()
  })

  // GET /books/:id
  fastify.get('/books/:id', async (req, reply) => {
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id)
    if (!book) return reply.code(404).send({ error: 'Not found' })
    return book
  })

  // POST /books
  fastify.post('/books', {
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

  // PATCH /books/:id
  fastify.patch('/books/:id', async (req, reply) => {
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

  // DELETE /books/:id
  fastify.delete('/books/:id', async (req, reply) => {
    const result = db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id)
    if (result.changes === 0) return reply.code(404).send({ error: 'Not found' })
    return reply.code(204).send()
  })
}

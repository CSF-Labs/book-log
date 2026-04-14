import { describe, it, expect, beforeEach } from 'vitest';
import { buildApp, buildDb } from '../app.js';
import type { FastifyInstance } from 'fastify';

// Each test suite gets a fresh in-memory DB
let app: FastifyInstance;

beforeEach(async () => {
  const db = buildDb(':memory:');
  app = await buildApp({ db });
  await app.ready();
});

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------
describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });
});

// ---------------------------------------------------------------------------
// List books
// ---------------------------------------------------------------------------
describe('GET /api/books', () => {
  it('returns empty array when no books', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/books' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
  });

  it('returns all books', async () => {
    await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Dune', author: 'Herbert' },
    });
    await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Foundation', author: 'Asimov' },
    });
    const res = await app.inject({ method: 'GET', url: '/api/books' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(2);
  });

  it('sorts by completion date newest first, nulls last', async () => {
    await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Old Book', author: 'A', completed_at: '2024-01-01' },
    });
    await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'New Book', author: 'B', completed_at: '2026-01-01' },
    });
    await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Unfinished', author: 'C' },
    });

    const res = await app.inject({ method: 'GET', url: '/api/books' });
    const books = res.json() as Array<{ title: string }>;
    expect(books[0].title).toBe('New Book');
    expect(books[1].title).toBe('Old Book');
    expect(books[2].title).toBe('Unfinished');
  });
});

// ---------------------------------------------------------------------------
// Get single book
// ---------------------------------------------------------------------------
describe('GET /api/books/:id', () => {
  it('returns the book', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: {
        title: 'Dune',
        author: 'Herbert',
        rating: 5,
        page_count: 412,
        genre: 'Sci-Fi',
      },
    });
    const { id } = created.json() as { id: number };

    const res = await app.inject({ method: 'GET', url: `/api/books/${id}` });
    expect(res.statusCode).toBe(200);
    const book = res.json() as {
      title: string;
      rating: number;
      page_count: number;
      genre: string;
    };
    expect(book.title).toBe('Dune');
    expect(book.rating).toBe(5);
    expect(book.page_count).toBe(412);
    expect(book.genre).toBe('Sci-Fi');
  });

  it('returns 404 for missing book', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/books/9999' });
    expect(res.statusCode).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// Create book
// ---------------------------------------------------------------------------
describe('POST /api/books', () => {
  it('creates a book with all fields', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: {
        title: 'The Pragmatic Programmer',
        author: 'Andy Hunt',
        completed_at: '2026-01-15',
        rating: 5,
        page_count: 352,
        genre: 'Software',
      },
    });
    expect(res.statusCode).toBe(201);
    const book = res.json() as {
      id: number;
      title: string;
      author: string;
      completed_at: string;
      rating: number;
      page_count: number;
      genre: string;
    };
    expect(book.id).toBeDefined();
    expect(book.title).toBe('The Pragmatic Programmer');
    expect(book.author).toBe('Andy Hunt');
    expect(book.completed_at).toBe('2026-01-15');
    expect(book.rating).toBe(5);
    expect(book.page_count).toBe(352);
    expect(book.genre).toBe('Software');
  });

  it('creates a book with only required fields', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Minimal', author: 'Nobody' },
    });
    expect(res.statusCode).toBe(201);
    const book = res.json() as {
      completed_at: null;
      rating: null;
      page_count: null;
      genre: null;
    };
    expect(book.completed_at).toBeNull();
    expect(book.rating).toBeNull();
    expect(book.page_count).toBeNull();
    expect(book.genre).toBeNull();
  });

  it('rejects missing title', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { author: 'Nobody' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects missing author', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Something' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects rating outside 1-5', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'X', author: 'Y', rating: 6 },
    });
    expect(res.statusCode).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// Update book
// ---------------------------------------------------------------------------
describe('PATCH /api/books/:id', () => {
  it('updates specified fields', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'Original', author: 'Smith', rating: 3 },
    });
    const { id } = created.json() as { id: number };

    const res = await app.inject({
      method: 'PATCH',
      url: `/api/books/${id}`,
      payload: { title: 'Updated', rating: 5 },
    });
    expect(res.statusCode).toBe(200);
    const book = res.json() as {
      title: string;
      rating: number;
      author: string;
    };
    expect(book.title).toBe('Updated');
    expect(book.rating).toBe(5);
    expect(book.author).toBe('Smith'); // unchanged
  });

  it('returns 404 for missing book', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: '/api/books/9999',
      payload: { title: 'Ghost' },
    });
    expect(res.statusCode).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// Delete book
// ---------------------------------------------------------------------------
describe('DELETE /api/books/:id', () => {
  it('deletes a book and returns 204', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/books',
      payload: { title: 'To Delete', author: 'Someone' },
    });
    const { id } = created.json() as { id: number };

    const del = await app.inject({ method: 'DELETE', url: `/api/books/${id}` });
    expect(del.statusCode).toBe(204);

    const get = await app.inject({ method: 'GET', url: `/api/books/${id}` });
    expect(get.statusCode).toBe(404);
  });

  it('returns 404 when deleting non-existent book', async () => {
    const res = await app.inject({ method: 'DELETE', url: '/api/books/9999' });
    expect(res.statusCode).toBe(404);
  });
});

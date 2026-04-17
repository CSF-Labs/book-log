import type { IBook } from '../models/IBook';
import type { IBookInput } from '../models/IBookInput';

/**
 * Fetches all books from the backend API.
 *
 * @async
 * @returns {Promise<IBook[]>} Array of all books
 * @throws {Error} If the API request fails
 * @endpoint GET /api/books
 */
export async function getBooks(): Promise<IBook[]> {
  const res = await fetch('/api/books');
  if (!res.ok) throw new Error('Failed to fetch books');
  return res.json();
}

/**
 * Creates a new book record on the backend.
 *
 * @async
 * @param {IBookInput} input - Book data to create
 * @returns {Promise<IBook>} The created book with generated id and created_at
 * @throws {Error} If the API request fails
 * @endpoint POST /api/books
 */
export async function createBook(input: IBookInput): Promise<IBook> {
  const res = await fetch('/api/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to create book');
  return res.json();
}

/**
 * Updates an existing book record on the backend.
 *
 * @async
 * @param {number} id - The book id to update
 * @param {Partial<IBookInput>} updates - Partial book data to update
 * @returns {Promise<IBook>} The updated book record
 * @throws {Error} If the API request fails
 * @endpoint PATCH /api/books/:id
 */
export async function updateBook(id: number, updates: Partial<IBookInput>): Promise<IBook> {
  const res = await fetch(`/api/books/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Failed to update book');
  return res.json();
}

/**
 * Deletes a book record from the backend.
 *
 * @async
 * @param {number} id - The book id to delete
 * @returns {Promise<void>}
 * @throws {Error} If the API request fails
 * @endpoint DELETE /api/books/:id
 */
export async function deleteBook(id: number): Promise<void> {
  const res = await fetch(`/api/books/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete book');
}

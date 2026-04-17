import { defineStore } from 'pinia';
import { ref, type Ref } from 'vue';
import * as booksService from '../services/books';
import type { IBook } from '../models/IBook';
import type { IBookInput } from '../models/IBookInput';

/**
 * Pinia store for managing books state and reactive data.
 *
 * Handles all book-related state (books array, loading, error) and provides
 * actions that call the books service to interact with the backend, then update
 * the reactive state accordingly.
 */
export const useBooksStore = defineStore('books', () => {
  /** @type {Ref<IBook[]>} Array of all books */
  const books: Ref<IBook[]> = ref([]);

  /** @type {Ref<boolean>} Whether a request is in flight */
  const loading = ref(false);

  /** @type {Ref<string | null>} Error message, if any request failed */
  const error: Ref<string | null> = ref(null);

  /**
   * Fetches all books from the backend and updates the books array.
   *
   * @async
   * @returns {Promise<void>}
   */
  async function fetchBooks(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      books.value = await booksService.getBooks();
    } catch {
      error.value = 'Failed to load books';
    } finally {
      loading.value = false;
    }
  }

  /**
   * Creates a new book via the service and updates the local books array.
   *
   * @async
   * @param {IBookInput} input - The book data to create
   * @returns {Promise<IBook>} The created book
   * @throws {Error} If the service call fails
   */
  async function addBook(input: IBookInput): Promise<IBook> {
    const book = await booksService.createBook(input);
    books.value.unshift(book);
    books.value.sort(sortFn);
    return book;
  }

  /**
   * Updates an existing book via the service and updates the local books array.
   *
   * @async
   * @param {number} id - The book id to update
   * @param {Partial<IBookInput>} updates - Partial book data to update
   * @returns {Promise<IBook>} The updated book
   * @throws {Error} If the service call fails
   */
  async function updateBook(id: number, updates: Partial<IBookInput>): Promise<IBook> {
    const updated = await booksService.updateBook(id, updates);
    const idx = books.value.findIndex((b) => b.id === id);
    if (idx !== -1) books.value[idx] = updated;
    books.value.sort(sortFn);
    return updated;
  }

  /**
   * Deletes a book via the service and removes it from the local books array.
   *
   * @async
   * @param {number} id - The book id to delete
   * @returns {Promise<void>}
   * @throws {Error} If the service call fails
   */
  async function deleteBook(id: number): Promise<void> {
    await booksService.deleteBook(id);
    books.value = books.value.filter((b) => b.id !== id);
  }

  return { books, loading, error, fetchBooks, addBook, updateBook, deleteBook };
});

/**
 * Client-side sort function for the books array.
 * Sorts by completed status (completed last), then by date (newest first).
 *
 * @param {IBook} a - First book
 * @param {IBook} b - Second book
 * @returns {number} Sort comparison result
 */
function sortFn(a: IBook, b: IBook): number {
  if (!a.completed_at && b.completed_at) return 1;
  if (a.completed_at && !b.completed_at) return -1;
  if (!a.completed_at && !b.completed_at) return b.created_at.localeCompare(a.created_at);
  return b.completed_at!.localeCompare(a.completed_at!);
}

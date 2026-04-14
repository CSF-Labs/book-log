import type { IBook } from './IBook';

/**
 * Input type for creating or updating a book record.
 * Omits the auto-generated `id` and `created_at` fields.
 *
 * @type {IBookInput}
 * @property {string} title - Book title
 * @property {string} author - Author name
 * @property {string | null} completed_at - ISO timestamp when the book was marked as completed, or null
 * @property {number | null} rating - User rating (1-5 stars) or null
 * @property {number | null} page_count - Total number of pages or null
 * @property {string | null} genre - Book genre or null
 */
export type IBookInput = Omit<IBook, 'id' | 'created_at'>;

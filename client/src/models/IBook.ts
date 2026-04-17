/**
 * Represents a book record in the database.
 *
 * @interface IBook
 * @property {number} id - Unique identifier for the book
 * @property {string} title - Book title
 * @property {string} author - Author name
 * @property {string | null} completed_at - ISO timestamp when the book was marked as completed, or null if incomplete
 * @property {number | null} rating - User rating (1-5 stars) or null if not rated
 * @property {number | null} page_count - Total number of pages in the book, or null if unknown
 * @property {string | null} genre - Book genre or category, or null if not specified
 * @property {string} created_at - ISO timestamp when the book record was created
 */
export interface IBook {
  id: number;
  title: string;
  author: string;
  completed_at: string | null;
  rating: number | null;
  page_count: number | null;
  genre: string | null;
  created_at: string;
}

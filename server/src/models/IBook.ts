/**
 * Book record as stored in the database.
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

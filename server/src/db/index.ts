import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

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

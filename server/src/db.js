import { DatabaseSync } from 'node:sqlite'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { mkdirSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, '../../data')
mkdirSync(dataDir, { recursive: true })

const db = new DatabaseSync(join(dataDir, 'books.db'))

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

export default db

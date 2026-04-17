import { buildApp, buildDb } from './app.js';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT: number = parseInt(process.env.PORT || '4040');
const DB_PATH: string = process.env.DB_PATH || join(__dirname, '../../data/books.db');

const db = buildDb(DB_PATH);
const app = await buildApp({ db, serveClient: true, logger: true });

try {
  await app.listen({ port: PORT, host: '0.0.0.0' });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

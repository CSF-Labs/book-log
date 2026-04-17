/**
 * Lightweight test server for Playwright e2e tests.
 *
 * Starts on port specified by E2E_PORT (or 4210 default) with an in-memory SQLite database.
 * Includes test reset endpoint for clearing state between test suites.
 */
import { buildApp, buildDb } from './app.js';

const PORT: number = parseInt(process.env.E2E_PORT || '4210');
const db = buildDb(':memory:');
const app = await buildApp({ db, serveClient: true, logger: false, testMode: true });

await app.listen({ port: PORT, host: '127.0.0.1' });
console.log(`[e2e server] http://127.0.0.1:${PORT}`);

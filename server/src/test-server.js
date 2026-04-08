// Lightweight test server for Playwright e2e — starts on PORT with a temp in-memory DB
import { buildApp, buildDb } from './app.js'

const PORT = parseInt(process.env.E2E_PORT || '4210')
const db = buildDb(':memory:')
const app = await buildApp({ db, serveClient: true, logger: false, testMode: true })

await app.listen({ port: PORT, host: '127.0.0.1' })
console.log(`[e2e server] http://127.0.0.1:${PORT}`)

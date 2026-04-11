import { buildApp, buildDb } from './app.js'

const PORT = parseInt(process.env.PORT || '4040')
const DB_PATH = process.env.DB_PATH || new URL('../../data/books.db', import.meta.url).pathname

const db = buildDb(DB_PATH)
const app = await buildApp({ db, serveClient: true, logger: true })

try {
  await app.listen({ port: PORT, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}

import Fastify from 'fastify'
import cors from '@fastify/cors'
import booksRoutes from './routes/books.js'

const fastify = Fastify({ logger: true })

await fastify.register(cors, { origin: ['http://localhost:5173', 'http://localhost:5174'] })
await fastify.register(booksRoutes, { prefix: '/api' })

fastify.get('/health', async () => ({ ok: true }))

try {
  await fastify.listen({ port: 4040, host: '0.0.0.0' })
} catch (err) {
  fastify.log.error(err)
  process.exit(1)
}

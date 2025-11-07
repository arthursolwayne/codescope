import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import { analyzeRoutes } from './routes/analyze.js'
import { gitRoutes } from './routes/git.js'
import { initRedis, closeRedis } from './cache/redis.js'
import { initGit } from './services/gitService.js'

const PORT = parseInt(process.env.PORT || '3001', 10)
const HOST = process.env.HOST || '0.0.0.0'
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

const fastify = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
})

/**
 * Register plugins
 */
async function registerPlugins() {
  // CORS
  await fastify.register(cors, {
    origin: CORS_ORIGIN,
    credentials: true,
  })
}

/**
 * Register routes
 */
async function registerRoutes() {
  // Health check
  fastify.get('/api/health', async () => {
    return {
      status: 'ok',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      repo: process.env.REPO_PATH,
    }
  })

  // Analysis routes
  await fastify.register(analyzeRoutes)

  // Git routes
  await fastify.register(gitRoutes)

  // Export route (placeholder)
  fastify.get<{ Querystring: { format: string } }>(
    '/api/export',
    async (request, reply) => {
      const { format } = request.query

      return reply.status(501).send({
        error: 'Not implemented',
        message: `Export to ${format} not yet implemented`,
      })
    }
  )
}

/**
 * Initialize services
 */
async function initServices() {
  console.log('[Server] Initializing services...')

  // Initialize Redis
  await initRedis()

  // Initialize Git
  initGit()

  console.log('[Server] Services initialized')
}

/**
 * Start server
 */
async function start() {
  try {
    // Initialize services
    await initServices()

    // Register plugins and routes
    await registerPlugins()
    await registerRoutes()

    // Start listening
    await fastify.listen({ port: PORT, host: HOST })

    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🔍 CodeScope Backend Server                        ║
║                                                       ║
║   Server:     http://${HOST}:${PORT}                 ║
║   Repository: ${process.env.REPO_PATH || 'Not set'}              ║
║   Cache:      ${process.env.REDIS_ENABLED === 'true' ? 'Redis' : 'Memory'}                              ║
║                                                       ║
║   Ready to analyze your codebase!                    ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `)
  } catch (error) {
    console.error('[Server] Failed to start:', error)
    process.exit(1)
  }
}

/**
 * Graceful shutdown
 */
async function shutdown() {
  console.log('\n[Server] Shutting down...')

  try {
    await closeRedis()
    await fastify.close()
    console.log('[Server] Shutdown complete')
    process.exit(0)
  } catch (error) {
    console.error('[Server] Error during shutdown:', error)
    process.exit(1)
  }
}

// Handle shutdown signals
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

// Start the server
start()

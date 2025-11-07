import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  getGitHistory,
  getRecentlyModifiedFiles,
  getContributorStats,
  getFileStats,
} from '../services/gitService.js'

export async function gitRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/git/history
   * Get git commit history
   */
  fastify.get<{ Querystring: { file?: string; since?: string } }>(
    '/api/git/history',
    async (
      request: FastifyRequest<{ Querystring: { file?: string; since?: string } }>,
      reply: FastifyReply
    ) => {
      try {
        const { file, since } = request.query
        const history = await getGitHistory(file, since)
        return reply.send(history)
      } catch (error) {
        console.error('[Git History] Error:', error)
        return reply.status(500).send({
          error: 'Failed to get git history',
          details: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }
  )

  /**
   * GET /api/git/recent
   * Get recently modified files
   */
  fastify.get<{ Querystring: { days?: string } }>(
    '/api/git/recent',
    async (request: FastifyRequest<{ Querystring: { days?: string } }>, reply: FastifyReply) => {
      try {
        const days = parseInt(request.query.days || '7', 10)
        const files = await getRecentlyModifiedFiles(days)
        return reply.send({ files })
      } catch (error) {
        console.error('[Git Recent] Error:', error)
        return reply.status(500).send({
          error: 'Failed to get recent files',
          details: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }
  )

  /**
   * GET /api/git/contributors
   * Get contributor statistics
   */
  fastify.get('/api/git/contributors', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const stats = await getContributorStats()

      // Convert Sets to arrays for JSON serialization
      const serializable = Object.entries(stats).map(([author, data]) => ({
        author,
        commits: data.commits,
        files: Array.from(data.files),
        fileCount: data.files.size,
      }))

      return reply.send(serializable)
    } catch (error) {
      console.error('[Git Contributors] Error:', error)
      return reply.status(500).send({
        error: 'Failed to get contributor stats',
        details: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  })

  /**
   * GET /api/git/file-stats
   * Get statistics for a specific file
   */
  fastify.get<{ Querystring: { file: string } }>(
    '/api/git/file-stats',
    async (request: FastifyRequest<{ Querystring: { file: string } }>, reply: FastifyReply) => {
      try {
        const { file } = request.query
        const stats = await getFileStats(file)
        return reply.send(stats)
      } catch (error) {
        console.error('[Git File Stats] Error:', error)
        return reply.status(500).send({
          error: 'Failed to get file stats',
          details: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }
  )
}

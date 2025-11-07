import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  executeClaudeCode,
  executeClaudeCodeStreaming,
  buildAnalysisPrompt,
} from '../services/claudeCode.js'
import { buildGraphFromAnalysis, parseClaudeCodeOutput } from '../utils/graphBuilder.js'
import { getCache, setCache, generateCacheKey } from '../cache/redis.js'
import type { AnalysisRequest, AnalysisResponse } from '../types/index.js'

export async function analyzeRoutes(fastify: FastifyInstance) {
  /**
   * POST /api/analyze
   * Analyze codebase with Claude Code CLI
   */
  fastify.post<{ Body: AnalysisRequest }>(
    '/api/analyze',
    async (request: FastifyRequest<{ Body: AnalysisRequest }>, reply: FastifyReply) => {
      try {
        const analysisRequest = request.body

        // Check cache first
        const cacheKey = generateCacheKey(
          'analysis',
          analysisRequest.type,
          analysisRequest.query
        )
        const cached = await getCache<AnalysisResponse>(cacheKey)
        if (cached) {
          console.log('[Analyze] Cache hit')
          return reply.send(cached)
        }

        // Build prompt for Claude Code
        const prompt = buildAnalysisPrompt(analysisRequest)

        // Execute Claude Code CLI
        const result = await executeClaudeCode(prompt, {
          cwd: process.env.REPO_PATH,
          appendSystemPrompt: `You are analyzing a codebase. Provide structured information about files, their paths, dependencies, and relationships. Format your response clearly with file paths and descriptions.`,
        })

        if (!result.success) {
          return reply.status(500).send({
            error: 'Claude Code execution failed',
            details: result.error,
          })
        }

        // Parse output
        const { files, dependencies } = parseClaudeCodeOutput(result.output)

        // Build response
        const response: AnalysisResponse = {
          answer: result.output,
          files,
          dependencies,
          insights: [],
        }

        // Add visual data
        if (files.length > 0) {
          response.visualData = buildGraphFromAnalysis(response)
        }

        // Cache the response
        await setCache(cacheKey, response, 3600) // Cache for 1 hour

        return reply.send(response)
      } catch (error) {
        console.error('[Analyze] Error:', error)
        return reply.status(500).send({
          error: 'Internal server error',
          details: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }
  )

  /**
   * POST /api/analyze/stream
   * Analyze with streaming response
   */
  fastify.post<{ Body: AnalysisRequest }>(
    '/api/analyze/stream',
    async (request: FastifyRequest<{ Body: AnalysisRequest }>, reply: FastifyReply) => {
      try {
        const analysisRequest = request.body

        // Set up SSE
        reply.raw.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        })

        const prompt = buildAnalysisPrompt(analysisRequest)

        // Execute with streaming
        let fullOutput = ''

        const result = await executeClaudeCodeStreaming(
          prompt,
          {
            cwd: process.env.REPO_PATH,
            appendSystemPrompt: `You are analyzing a codebase. Provide structured information about files, their paths, dependencies, and relationships.`,
          },
          (chunk: string) => {
            fullOutput += chunk

            // Send chunk to client
            reply.raw.write(
              `data: ${JSON.stringify({ type: 'content', content: chunk })}\n\n`
            )
          }
        )

        // Parse final output
        const { files, dependencies } = parseClaudeCodeOutput(fullOutput)

        const response: AnalysisResponse = {
          answer: fullOutput,
          files,
          dependencies,
          insights: [],
        }

        if (files.length > 0) {
          response.visualData = buildGraphFromAnalysis(response)
        }

        // Send complete response
        reply.raw.write(
          `data: ${JSON.stringify({ type: 'complete', data: response })}\n\n`
        )
        reply.raw.write('data: [DONE]\n\n')
        reply.raw.end()
      } catch (error) {
        console.error('[Analyze Stream] Error:', error)
        reply.raw.write(
          `data: ${JSON.stringify({ type: 'error', error: error instanceof Error ? error.message : 'Unknown error' })}\n\n`
        )
        reply.raw.end()
      }
    }
  )

  /**
   * POST /api/expand
   * Expand a specific node to show its dependencies
   */
  fastify.post<{ Body: { nodePath: string } }>(
    '/api/expand',
    async (request: FastifyRequest<{ Body: { nodePath: string } }>, reply: FastifyReply) => {
      try {
        const { nodePath } = request.body

        // Check cache
        const cacheKey = generateCacheKey('expand', nodePath)
        const cached = await getCache<AnalysisResponse>(cacheKey)
        if (cached) {
          return reply.send(cached)
        }

        const prompt = `Analyze the file "${nodePath}" and list:
1. All files it imports (dependencies)
2. All files that import it (dependents)
3. Key functions and exports
4. Brief summary of its purpose

Provide file paths and their relationships.`

        const result = await executeClaudeCode(prompt, {
          cwd: process.env.REPO_PATH,
        })

        if (!result.success) {
          return reply.status(500).send({
            error: 'Failed to expand node',
            details: result.error,
          })
        }

        const { files, dependencies } = parseClaudeCodeOutput(result.output)

        const response: AnalysisResponse = {
          answer: result.output,
          files,
          dependencies,
        }

        if (files.length > 0) {
          response.visualData = buildGraphFromAnalysis(response)
        }

        await setCache(cacheKey, response)

        return reply.send(response)
      } catch (error) {
        console.error('[Expand] Error:', error)
        return reply.status(500).send({
          error: 'Internal server error',
          details: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }
  )

  /**
   * GET /api/search
   * Search codebase
   */
  fastify.get<{ Querystring: { q: string } }>(
    '/api/search',
    async (request: FastifyRequest<{ Querystring: { q: string } }>, reply: FastifyReply) => {
      try {
        const { q } = request.query

        const prompt = `Search the codebase for: "${q}"

Find relevant files, functions, and code snippets. Provide file paths and brief descriptions.`

        const result = await executeClaudeCode(prompt, {
          cwd: process.env.REPO_PATH,
        })

        if (!result.success) {
          return reply.status(500).send({
            error: 'Search failed',
            details: result.error,
          })
        }

        const { files, dependencies } = parseClaudeCodeOutput(result.output)

        const response: AnalysisResponse = {
          answer: result.output,
          files,
          dependencies,
        }

        return reply.send(response)
      } catch (error) {
        console.error('[Search] Error:', error)
        return reply.status(500).send({
          error: 'Internal server error',
          details: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }
  )
}

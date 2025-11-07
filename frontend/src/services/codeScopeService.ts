import axios from 'axios'
import type { AnalysisRequest, AnalysisResponse } from '../types'

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: API_URL,
  timeout: 120000, // 2 minutes for complex analysis
  headers: {
    'Content-Type': 'application/json',
  },
})

// ============================================================================
// Analysis API
// ============================================================================

export async function analyzeCode(request: AnalysisRequest): Promise<AnalysisResponse> {
  const response = await api.post<AnalysisResponse>('/api/analyze', request)
  return response.data
}

export async function analyzeCodeStreaming(
  request: AnalysisRequest,
  onChunk: (chunk: string) => void,
  onComplete: (response: AnalysisResponse) => void,
  onError: (error: Error) => void
): Promise<void> {
  try {
    const response = await fetch(`${API_URL}/api/analyze/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    if (!reader) {
      throw new Error('No response body')
    }

    let buffer = ''
    let fullResponse = ''

    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')

      // Keep the last incomplete line in the buffer
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)

          if (data === '[DONE]') {
            // Parse the complete response
            try {
              const parsedResponse = JSON.parse(fullResponse) as AnalysisResponse
              onComplete(parsedResponse)
            } catch (e) {
              console.error('Failed to parse final response:', e)
            }
            return
          }

          try {
            const chunk = JSON.parse(data)

            if (chunk.type === 'content') {
              fullResponse += chunk.content
              onChunk(chunk.content)
            } else if (chunk.type === 'complete') {
              onComplete(chunk.data)
            }
          } catch (e) {
            console.error('Failed to parse chunk:', e)
          }
        }
      }
    }
  } catch (error) {
    onError(error as Error)
  }
}

// ============================================================================
// Node Expansion
// ============================================================================

export async function expandNode(nodePath: string): Promise<AnalysisResponse> {
  const response = await api.post<AnalysisResponse>('/api/expand', {
    nodePath,
  })
  return response.data
}

// ============================================================================
// Search
// ============================================================================

export async function searchCode(query: string): Promise<AnalysisResponse> {
  const response = await api.get<AnalysisResponse>('/api/search', {
    params: { q: query },
  })
  return response.data
}

// ============================================================================
// Git History
// ============================================================================

export interface GitHistoryResponse {
  commits: Array<{
    hash: string
    author: string
    date: string
    message: string
    filesChanged: string[]
  }>
  fileActivity: Record<string, number>
}

export async function getGitHistory(
  filePath?: string,
  since?: string
): Promise<GitHistoryResponse> {
  const response = await api.get<GitHistoryResponse>('/api/git/history', {
    params: { file: filePath, since },
  })
  return response.data
}

// ============================================================================
// Export
// ============================================================================

export async function exportGraph(format: 'json' | 'png' | 'svg'): Promise<Blob> {
  const response = await api.get('/api/export', {
    params: { format },
    responseType: 'blob',
  })
  return response.data
}

// ============================================================================
// Health Check
// ============================================================================

export async function healthCheck(): Promise<{ status: string; version: string }> {
  const response = await api.get('/api/health')
  return response.data
}

import { spawn } from 'child_process'
import type { ClaudeCodeOptions, ClaudeCodeResult } from '../types/index.js'

const CLAUDE_CLI_PATH = process.env.CLAUDE_CLI_PATH || 'claude'

/**
 * Execute Claude Code CLI in headless mode
 */
export async function executeClaudeCode(
  prompt: string,
  options: ClaudeCodeOptions = {}
): Promise<ClaudeCodeResult> {
  return new Promise((resolve, reject) => {
    const args: string[] = ['-p', prompt]

    // Add output format
    if (options.outputFormat) {
      args.push('--output-format', options.outputFormat)
    } else {
      args.push('--output-format', 'json')
    }

    // Add allowed tools
    if (options.allowedTools && options.allowedTools.length > 0) {
      args.push('--allowedTools', options.allowedTools.join(','))
    }

    // Add system prompt
    if (options.appendSystemPrompt) {
      args.push('--append-system-prompt', options.appendSystemPrompt)
    }

    // Add session handling
    if (options.sessionId) {
      args.push('--resume', options.sessionId)
    } else if (options.continueSession) {
      args.push('--continue')
    }

    // Add verbose logging
    if (options.verbose) {
      args.push('--verbose')
    }

    console.log(`[Claude Code] Executing: ${CLAUDE_CLI_PATH} ${args.join(' ')}`)

    const startTime = Date.now()
    let stdout = ''
    let stderr = ''

    const child = spawn(CLAUDE_CLI_PATH, args, {
      cwd: options.cwd || process.env.REPO_PATH || process.cwd(),
      env: process.env,
    })

    child.stdout.on('data', (data) => {
      stdout += data.toString()
    })

    child.stderr.on('data', (data) => {
      stderr += data.toString()
    })

    child.on('error', (error) => {
      console.error('[Claude Code] Process error:', error)
      reject(new Error(`Failed to execute Claude Code: ${error.message}`))
    })

    child.on('close', (code) => {
      const duration = Date.now() - startTime

      if (code !== 0) {
        console.error('[Claude Code] Exit code:', code)
        console.error('[Claude Code] stderr:', stderr)
        resolve({
          success: false,
          output: stdout,
          error: stderr || `Process exited with code ${code}`,
          duration,
        })
        return
      }

      try {
        // Parse JSON output if format is json
        if (options.outputFormat === 'json' || !options.outputFormat) {
          const jsonOutput = JSON.parse(stdout)
          resolve({
            success: true,
            output: jsonOutput.result || stdout,
            sessionId: jsonOutput.session_id,
            cost: jsonOutput.total_cost_usd,
            duration: jsonOutput.duration_ms || duration,
          })
        } else {
          resolve({
            success: true,
            output: stdout,
            duration,
          })
        }
      } catch (error) {
        // If JSON parsing fails, return raw output
        resolve({
          success: true,
          output: stdout,
          duration,
        })
      }
    })
  })
}

/**
 * Execute Claude Code CLI with streaming output
 */
export async function executeClaudeCodeStreaming(
  prompt: string,
  options: ClaudeCodeOptions = {},
  onChunk: (chunk: string) => void
): Promise<ClaudeCodeResult> {
  return new Promise((resolve, reject) => {
    const args: string[] = ['-p', prompt, '--output-format', 'stream-json']

    if (options.allowedTools && options.allowedTools.length > 0) {
      args.push('--allowedTools', options.allowedTools.join(','))
    }

    if (options.appendSystemPrompt) {
      args.push('--append-system-prompt', options.appendSystemPrompt)
    }

    if (options.sessionId) {
      args.push('--resume', options.sessionId)
    }

    console.log(`[Claude Code Streaming] Executing: ${CLAUDE_CLI_PATH} ${args.join(' ')}`)

    const startTime = Date.now()
    let fullOutput = ''
    let stderr = ''

    const child = spawn(CLAUDE_CLI_PATH, args, {
      cwd: options.cwd || process.env.REPO_PATH || process.cwd(),
      env: process.env,
    })

    child.stdout.on('data', (data) => {
      const chunk = data.toString()
      fullOutput += chunk
      onChunk(chunk)
    })

    child.stderr.on('data', (data) => {
      stderr += data.toString()
    })

    child.on('error', (error) => {
      console.error('[Claude Code Streaming] Process error:', error)
      reject(new Error(`Failed to execute Claude Code: ${error.message}`))
    })

    child.on('close', (code) => {
      const duration = Date.now() - startTime

      if (code !== 0) {
        console.error('[Claude Code Streaming] Exit code:', code)
        console.error('[Claude Code Streaming] stderr:', stderr)
        resolve({
          success: false,
          output: fullOutput,
          error: stderr || `Process exited with code ${code}`,
          duration,
        })
        return
      }

      resolve({
        success: true,
        output: fullOutput,
        duration,
      })
    })
  })
}

/**
 * Build a comprehensive prompt for Claude Code to analyze the codebase
 */
export function buildAnalysisPrompt(request: {
  query: string
  type: string
  scope?: any
}): string {
  let prompt = ''

  // Add context based on query type
  switch (request.type) {
    case 'architecture':
      prompt = `Analyze the architecture of this codebase and provide:
1. A high-level overview of major modules/components
2. Key architectural patterns used
3. Directory structure with purpose of each major folder
4. Technology stack

User question: ${request.query}

Provide a structured response with file paths and descriptions.`
      break

    case 'dependencies':
      prompt = `Analyze dependencies in this codebase:
${request.scope?.files ? `Focus on files: ${request.scope.files.join(', ')}` : ''}

User question: ${request.query}

Provide:
1. List of key files and their dependencies
2. Import/export relationships
3. Dependency graph information

Format as structured data with file paths and their relationships.`
      break

    case 'file-analysis':
      prompt = `Analyze this specific file in detail:
${request.scope?.files ? `File: ${request.scope.files[0]}` : ''}

User question: ${request.query}

Provide:
1. Purpose and functionality
2. Key functions/classes
3. Dependencies and dependents
4. Complexity metrics
5. Potential issues or improvements`
      break

    case 'complexity-analysis':
      prompt = `Analyze code complexity:
${request.scope?.files ? `Files: ${request.scope.files.join(', ')}` : 'All files'}

User question: ${request.query}

Provide:
1. Most complex files/functions
2. Cyclomatic complexity metrics
3. Code smell indicators
4. Recommendations for refactoring`
      break

    case 'change-history':
      prompt = `Analyze change history using git:
${request.scope?.files ? `Files: ${request.scope.files.join(', ')}` : ''}

User question: ${request.query}

Provide:
1. Recent commits
2. Most frequently modified files
3. Contributors and their focus areas`
      break

    case 'expand-node':
      prompt = `Analyze this file and its connections:
File: ${request.scope?.nodePath || request.query}

Provide:
1. All files this file imports
2. All files that import this file
3. Functions/classes exported
4. Key dependencies

Format as structured data with file paths and relationships.`
      break

    default:
      prompt = `${request.query}

Analyze the codebase and provide relevant information including:
1. Relevant files and their purpose
2. Code structure and organization
3. Dependencies and relationships

Provide structured information with file paths.`
  }

  return prompt
}

// ============================================================================
// Analysis Types
// ============================================================================

export type QueryType =
  | 'semantic-search'
  | 'dependencies'
  | 'architecture'
  | 'file-analysis'
  | 'complexity-analysis'
  | 'change-history'
  | 'expand-node'

export interface AnalysisRequest {
  query: string
  type: QueryType
  scope?: {
    files?: string[]
    depth?: number
    nodePath?: string
  }
  visualizationMode?: string
}

export interface NodeMetrics {
  lines: number
  complexity: number
  dependencies: number
  lastModified: string
  commits?: number
  contributors?: number
}

export interface FileInfo {
  path: string
  language: string
  summary: string
  metrics: NodeMetrics
  functions?: FunctionInfo[]
}

export interface FunctionInfo {
  name: string
  line: number
  complexity: number
  calls?: string[]
}

export interface DependencyInfo {
  from: string
  to: string
  type: 'import' | 'call' | 'extends' | 'implements' | 'dependency'
  strength?: number
}

export interface InsightInfo {
  type: 'architecture-pattern' | 'code-smell' | 'best-practice' | 'warning'
  severity: 'info' | 'warning' | 'error'
  description: string
  location?: string
}

export interface VisualData {
  nodes: CodeNode[]
  edges: CodeEdge[]
  highlightedNodes: string[]
  focusNode?: string
}

export interface CodeNode {
  id: string
  type: string
  data: {
    label: string
    path: string
    type: string
    metrics?: NodeMetrics
    summary?: string
    expanded: boolean
    highlighted: boolean
    language?: string
    complexity?: number
    changeFrequency?: number
  }
  position: { x: number; y: number }
}

export interface CodeEdge {
  id: string
  source: string
  target: string
  type?: string
  data?: {
    type: string
    strength?: number
    label?: string
  }
}

export interface AnalysisResponse {
  answer: string
  files: FileInfo[]
  dependencies: DependencyInfo[]
  insights?: InsightInfo[]
  visualData?: VisualData
}

// ============================================================================
// Claude Code CLI Types
// ============================================================================

export interface ClaudeCodeOptions {
  cwd?: string
  outputFormat?: 'text' | 'json' | 'stream-json'
  allowedTools?: string[]
  appendSystemPrompt?: string
  sessionId?: string
  continueSession?: boolean
  verbose?: boolean
}

export interface ClaudeCodeResult {
  success: boolean
  output: string
  error?: string
  sessionId?: string
  cost?: number
  duration?: number
}

// ============================================================================
// Cache Types
// ============================================================================

export interface CacheEntry {
  key: string
  value: any
  ttl?: number
  createdAt: number
}

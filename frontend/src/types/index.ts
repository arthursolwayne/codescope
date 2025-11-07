import { Node as ReactFlowNode, Edge as ReactFlowEdge } from 'reactflow'

// ============================================================================
// Core Types
// ============================================================================

export type NodeType = 'file' | 'directory' | 'function' | 'module' | 'architecture'

export type EdgeType = 'import' | 'call' | 'extends' | 'implements' | 'dependency'

export type VisualizationMode = 'dependency' | 'call' | 'architecture' | 'complexity' | 'change'

export type LayoutAlgorithm = 'force' | 'hierarchical' | 'circular'

export type Theme = 'dark' | 'light'

// ============================================================================
// Node Data Structure
// ============================================================================

export interface NodeMetrics {
  lines: number
  complexity: number
  dependencies: number
  lastModified: string
  commits?: number
  contributors?: number
}

export interface NodeData {
  label: string
  path: string
  type: NodeType
  metrics?: NodeMetrics
  summary?: string
  expanded: boolean
  highlighted: boolean
  language?: string
  complexity?: number
  changeFrequency?: number
}

export type CodeNode = ReactFlowNode<NodeData>

// ============================================================================
// Edge Data Structure
// ============================================================================

export interface EdgeData {
  type: EdgeType
  strength?: number
  label?: string
}

export type CodeEdge = ReactFlowEdge<EdgeData>

// ============================================================================
// Message Structure
// ============================================================================

export interface VisualData {
  nodes: CodeNode[]
  edges: CodeEdge[]
  highlightedNodes: string[]
  focusNode?: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  visualData?: VisualData
  isStreaming?: boolean
}

// ============================================================================
// Analysis Request/Response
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
  visualizationMode?: VisualizationMode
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
  type: EdgeType
  strength?: number
}

export interface InsightInfo {
  type: 'architecture-pattern' | 'code-smell' | 'best-practice' | 'warning'
  severity: 'info' | 'warning' | 'error'
  description: string
  location?: string
}

export interface AnalysisResponse {
  answer: string
  files: FileInfo[]
  dependencies: DependencyInfo[]
  insights?: InsightInfo[]
  visualData?: VisualData
}

// ============================================================================
// Store State
// ============================================================================

export interface GraphState {
  nodes: CodeNode[]
  edges: CodeEdge[]
  selectedNode: string | null
  highlightedNodes: string[]
  visualizationMode: VisualizationMode
  layoutAlgorithm: LayoutAlgorithm
  zoomLevel: number
}

export interface ChatState {
  messages: Message[]
  isLoading: boolean
  sessionId: string | null
}

export interface UIState {
  theme: Theme
  sidebarOpen: boolean
  miniMapOpen: boolean
  searchQuery: string
  filterOptions: FilterOptions
}

export interface FilterOptions {
  minComplexity?: number
  maxComplexity?: number
  fileTypes?: string[]
  showOnlyModified?: boolean
  dateRange?: [Date, Date]
}

// ============================================================================
// Context Menu
// ============================================================================

export interface ContextMenuOption {
  label: string
  icon?: string
  action: () => void
  disabled?: boolean
}

// ============================================================================
// Zoom Levels (Semantic Zoom)
// ============================================================================

export interface ZoomLevelConfig {
  level: number
  name: string
  description: string
  showLabels: boolean
  showMetrics: boolean
  showFunctions: boolean
  nodeSize: 'small' | 'medium' | 'large'
}

export const ZOOM_LEVELS: ZoomLevelConfig[] = [
  {
    level: 0.1,
    name: 'Architecture',
    description: 'Show major modules',
    showLabels: true,
    showMetrics: false,
    showFunctions: false,
    nodeSize: 'large',
  },
  {
    level: 0.5,
    name: 'Module',
    description: 'Show files within modules',
    showLabels: true,
    showMetrics: false,
    showFunctions: false,
    nodeSize: 'medium',
  },
  {
    level: 1.0,
    name: 'Detail',
    description: 'Show files with metrics',
    showLabels: true,
    showMetrics: true,
    showFunctions: false,
    nodeSize: 'medium',
  },
  {
    level: 2.0,
    name: 'Code',
    description: 'Show functions within files',
    showLabels: true,
    showMetrics: true,
    showFunctions: true,
    nodeSize: 'small',
  },
]

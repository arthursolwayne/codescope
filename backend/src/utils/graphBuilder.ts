import type {
  AnalysisResponse,
  CodeNode,
  CodeEdge,
  FileInfo,
  DependencyInfo,
  VisualData,
} from '../types/index.js'

/**
 * Build visual graph data from analysis response
 */
export function buildGraphFromAnalysis(response: AnalysisResponse): VisualData {
  const nodes: CodeNode[] = []
  const edges: CodeEdge[] = []
  const highlightedNodes: string[] = []

  // Create nodes from files
  response.files.forEach((file, index) => {
    const node: CodeNode = {
      id: file.path,
      type: 'default',
      data: {
        label: getFileName(file.path),
        path: file.path,
        type: determineNodeType(file.path),
        metrics: file.metrics,
        summary: file.summary,
        expanded: false,
        highlighted: true,
        language: file.language,
        complexity: file.metrics.complexity,
      },
      position: {
        x: 0, // Will be calculated by layout algorithm
        y: 0,
      },
    }

    nodes.push(node)
    highlightedNodes.push(file.path)

    // Add function nodes if present and complexity is high
    if (file.functions && file.functions.length > 0 && file.metrics.complexity > 15) {
      file.functions.forEach((func) => {
        const funcNode: CodeNode = {
          id: `${file.path}::${func.name}`,
          type: 'default',
          data: {
            label: func.name,
            path: `${file.path}::${func.name}`,
            type: 'function',
            metrics: {
              lines: 0,
              complexity: func.complexity,
              dependencies: func.calls?.length || 0,
              lastModified: file.metrics.lastModified,
            },
            expanded: false,
            highlighted: false,
          },
          position: { x: 0, y: 0 },
        }
        nodes.push(funcNode)

        // Add edge from file to function
        edges.push({
          id: `${file.path}-to-${func.name}`,
          source: file.path,
          target: `${file.path}::${func.name}`,
          type: 'default',
          data: {
            type: 'contains',
          },
        })
      })
    }
  })

  // Create edges from dependencies
  response.dependencies.forEach((dep) => {
    const edgeId = `${dep.from}-to-${dep.to}`
    edges.push({
      id: edgeId,
      source: dep.from,
      target: dep.to,
      type: 'default',
      data: {
        type: dep.type,
        strength: dep.strength || 1,
      },
    })
  })

  return {
    nodes,
    edges,
    highlightedNodes,
  }
}

/**
 * Parse Claude Code output to extract file information
 */
export function parseClaudeCodeOutput(output: string): {
  files: FileInfo[]
  dependencies: DependencyInfo[]
} {
  const files: FileInfo[] = []
  const dependencies: DependencyInfo[] = []

  // Try to extract file paths from output
  const filePathRegex = /(?:^|\s)([a-zA-Z0-9_\-./]+\.(ts|tsx|js|jsx|py|go|rs|java|cpp|c|h|hpp))/gm
  const matches = output.matchAll(filePathRegex)

  const filePaths = new Set<string>()
  for (const match of matches) {
    filePaths.add(match[1])
  }

  // Create FileInfo for each discovered file
  filePaths.forEach((path) => {
    files.push({
      path,
      language: getLanguageFromPath(path),
      summary: extractFileSummary(output, path),
      metrics: {
        lines: 100, // Placeholder
        complexity: estimateComplexity(path),
        dependencies: 0,
        lastModified: new Date().toISOString(),
      },
    })
  })

  // Try to extract dependency relationships
  const importRegex = /import.*from ['"](.+)['"]/g
  const importMatches = output.matchAll(importRegex)

  for (const match of importMatches) {
    const targetPath = match[1]
    // Try to find source file context
    const sourceFiles = Array.from(filePaths)
    if (sourceFiles.length > 0) {
      dependencies.push({
        from: sourceFiles[0], // Simplified - would need better context
        to: targetPath,
        type: 'import',
      })
    }
  }

  return { files, dependencies }
}

/**
 * Extract file name from path
 */
function getFileName(path: string): string {
  return path.split('/').pop() || path
}

/**
 * Determine node type from file path
 */
function determineNodeType(path: string): string {
  if (path.endsWith('/')) return 'directory'
  if (path.includes('::')) return 'function'

  const fileName = getFileName(path)

  // Check for specific patterns
  if (fileName.includes('index.')) return 'module'
  if (fileName.includes('App.') || fileName.includes('Main.')) return 'module'
  if (fileName.match(/^[A-Z]/)) return 'module' // PascalCase likely a component/module

  return 'file'
}

/**
 * Get programming language from file path
 */
function getLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase()

  const languageMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    go: 'go',
    rs: 'rust',
    java: 'java',
    cpp: 'c++',
    c: 'c',
    h: 'c',
    hpp: 'c++',
    rb: 'ruby',
    php: 'php',
    cs: 'csharp',
    swift: 'swift',
    kt: 'kotlin',
  }

  return languageMap[ext || ''] || 'unknown'
}

/**
 * Extract file summary from Claude output
 */
function extractFileSummary(output: string, filePath: string): string {
  // Try to find sentences mentioning this file
  const sentences = output.split(/[.!?]+/)
  for (const sentence of sentences) {
    if (sentence.includes(filePath)) {
      return sentence.trim()
    }
  }

  return 'Code file in the project'
}

/**
 * Estimate complexity from file path (placeholder)
 */
function estimateComplexity(path: string): number {
  // Simple heuristic based on path depth and file type
  const depth = path.split('/').length
  const fileName = getFileName(path)

  let complexity = depth * 2

  // Add complexity for common patterns
  if (fileName.includes('Controller')) complexity += 5
  if (fileName.includes('Service')) complexity += 4
  if (fileName.includes('Utils') || fileName.includes('Helper')) complexity += 2
  if (fileName.includes('Config')) complexity += 1

  return Math.min(complexity, 30)
}

/**
 * Merge new visual data with existing data
 */
export function mergeVisualData(
  existing: VisualData,
  newData: VisualData
): VisualData {
  const existingNodeIds = new Set(existing.nodes.map((n) => n.id))
  const existingEdgeIds = new Set(existing.edges.map((e) => e.id))

  const mergedNodes = [
    ...existing.nodes,
    ...newData.nodes.filter((n) => !existingNodeIds.has(n.id)),
  ]

  const mergedEdges = [
    ...existing.edges,
    ...newData.edges.filter((e) => !existingEdgeIds.has(e.id)),
  ]

  return {
    nodes: mergedNodes,
    edges: mergedEdges,
    highlightedNodes: [
      ...new Set([...existing.highlightedNodes, ...newData.highlightedNodes]),
    ],
    focusNode: newData.focusNode || existing.focusNode,
  }
}

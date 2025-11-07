import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  SimulationNodeDatum,
  SimulationLinkDatum,
} from 'd3-force'
import { stratify, tree, cluster } from 'd3-hierarchy'
import dagre from 'dagre'
import type { CodeNode, CodeEdge, LayoutAlgorithm } from '../types'

// ============================================================================
// Force-Directed Layout
// ============================================================================

interface ForceNode extends SimulationNodeDatum {
  id: string
  x?: number
  y?: number
}

interface ForceLink extends SimulationLinkDatum<ForceNode> {
  source: string | ForceNode
  target: string | ForceNode
}

export function applyForceLayout(
  nodes: CodeNode[],
  edges: CodeEdge[],
  width: number = 1200,
  height: number = 800
): CodeNode[] {
  // Create force nodes
  const forceNodes: ForceNode[] = nodes.map((node) => ({
    id: node.id,
    x: node.position.x || Math.random() * width,
    y: node.position.y || Math.random() * height,
  }))

  // Create force links
  const forceLinks: ForceLink[] = edges.map((edge) => ({
    source: edge.source,
    target: edge.target,
  }))

  // Run simulation
  const simulation = forceSimulation(forceNodes)
    .force(
      'link',
      forceLink(forceLinks)
        .id((d: any) => d.id)
        .distance(150)
        .strength(0.5)
    )
    .force('charge', forceManyBody().strength(-500))
    .force('center', forceCenter(width / 2, height / 2))
    .force('collide', forceCollide().radius(60))
    .stop()

  // Run simulation manually for faster convergence
  const iterations = 300
  for (let i = 0; i < iterations; i++) {
    simulation.tick()
  }

  // Update node positions
  return nodes.map((node) => {
    const forceNode = forceNodes.find((fn) => fn.id === node.id)
    return {
      ...node,
      position: {
        x: forceNode?.x || node.position.x,
        y: forceNode?.y || node.position.y,
      },
    }
  })
}

// ============================================================================
// Hierarchical Layout (using dagre)
// ============================================================================

export function applyHierarchicalLayout(
  nodes: CodeNode[],
  edges: CodeEdge[]
): CodeNode[] {
  const g = new dagre.graphlib.Graph()

  // Set graph options
  g.setGraph({
    rankdir: 'TB', // Top to bottom
    align: 'UL',
    nodesep: 80,
    edgesep: 40,
    ranksep: 100,
  })

  // Default node and edge settings
  g.setDefaultEdgeLabel(() => ({}))

  // Add nodes
  nodes.forEach((node) => {
    const size = getNodeSize(node)
    g.setNode(node.id, { width: size.width, height: size.height })
  })

  // Add edges
  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target)
  })

  // Calculate layout
  dagre.layout(g)

  // Update node positions
  return nodes.map((node) => {
    const dagreNode = g.node(node.id)
    return {
      ...node,
      position: {
        x: dagreNode.x - dagreNode.width / 2,
        y: dagreNode.y - dagreNode.height / 2,
      },
    }
  })
}

// ============================================================================
// Circular Layout
// ============================================================================

export function applyCircularLayout(
  nodes: CodeNode[],
  edges: CodeEdge[],
  width: number = 1200,
  height: number = 800
): CodeNode[] {
  const radius = Math.min(width, height) / 2 - 100
  const centerX = width / 2
  const centerY = height / 2

  // Sort nodes by complexity or importance
  const sortedNodes = [...nodes].sort((a, b) => {
    const complexityA = a.data.metrics?.complexity || 0
    const complexityB = b.data.metrics?.complexity || 0
    return complexityB - complexityA
  })

  // Arrange in circle
  return sortedNodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / nodes.length
    return {
      ...node,
      position: {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      },
    }
  })
}

// ============================================================================
// Tree Layout (for directory structures)
// ============================================================================

export function applyTreeLayout(
  nodes: CodeNode[],
  edges: CodeEdge[],
  width: number = 1200,
  height: number = 800
): CodeNode[] {
  // Build hierarchy
  const root = buildHierarchy(nodes, edges)

  if (!root) {
    return nodes // Return original if can't build hierarchy
  }

  // Create tree layout
  const treeLayout = tree<any>()
    .size([width - 200, height - 200])
    .separation((a, b) => (a.parent === b.parent ? 1 : 2))

  // Apply layout
  const treeRoot = treeLayout(root)

  // Update positions
  const positionMap = new Map<string, { x: number; y: number }>()
  treeRoot.descendants().forEach((node) => {
    positionMap.set(node.data.id, { x: node.x + 100, y: node.y + 100 })
  })

  return nodes.map((node) => {
    const pos = positionMap.get(node.id)
    return pos ? { ...node, position: pos } : node
  })
}

// ============================================================================
// Layout Router
// ============================================================================

export function applyLayout(
  algorithm: LayoutAlgorithm,
  nodes: CodeNode[],
  edges: CodeEdge[],
  width?: number,
  height?: number
): CodeNode[] {
  switch (algorithm) {
    case 'force':
      return applyForceLayout(nodes, edges, width, height)
    case 'hierarchical':
      return applyHierarchicalLayout(nodes, edges)
    case 'circular':
      return applyCircularLayout(nodes, edges, width, height)
    default:
      return nodes
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

function getNodeSize(node: CodeNode): { width: number; height: number } {
  const baseSize = 80

  if (node.data.type === 'directory') {
    return { width: 120, height: 80 }
  }

  if (node.data.type === 'module' || node.data.type === 'architecture') {
    return { width: 150, height: 100 }
  }

  const complexity = node.data.metrics?.complexity || 1
  const scale = Math.sqrt(complexity) / 3
  const size = baseSize + scale * 20

  return { width: size, height: size }
}

function buildHierarchy(nodes: CodeNode[], edges: CodeEdge[]): any {
  // Build parent-child relationships from edges
  const childToParent = new Map<string, string>()
  edges.forEach((edge) => {
    if (edge.data?.type === 'import' || edge.data?.type === 'dependency') {
      childToParent.set(edge.target, edge.source)
    }
  })

  // Find root nodes (nodes without parents)
  const roots = nodes.filter((node) => !childToParent.has(node.id))

  if (roots.length === 0) {
    // If no clear root, use first node
    if (nodes.length > 0) {
      return stratify<CodeNode>()
        .id((d) => d.id)
        .parentId(() => null)(nodes)
    }
    return null
  }

  // Create hierarchy from first root
  try {
    return stratify<CodeNode>()
      .id((d) => d.id)
      .parentId((d) => childToParent.get(d.id) || null)(nodes)
  } catch (e) {
    // If stratify fails (cycles, etc.), return null
    return null
  }
}

// ============================================================================
// Auto Layout (smart selection)
// ============================================================================

export function selectBestLayout(
  nodes: CodeNode[],
  edges: CodeEdge[]
): LayoutAlgorithm {
  const nodeCount = nodes.length
  const edgeCount = edges.length
  const edgeRatio = edgeCount / Math.max(nodeCount, 1)

  // Check if it's a tree structure
  const isTree = edgeCount === nodeCount - 1

  if (isTree) {
    return 'hierarchical'
  }

  // For small graphs, use force layout
  if (nodeCount < 20) {
    return 'force'
  }

  // For highly connected graphs, use circular
  if (edgeRatio > 2) {
    return 'circular'
  }

  // Default to hierarchical for larger graphs
  return 'hierarchical'
}

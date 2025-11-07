import { useCallback, useEffect, useState } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Connection,
  useReactFlow,
  Panel,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { motion } from 'framer-motion'
import { useCodeScopeStore } from '../../stores/codeScopeStore'
import { applyLayout } from '../../lib/graphLayout'
import { expandNode } from '../../services/codeScopeService'
import CodeNodeComponent from './CodeNode'
import CodeEdgeComponent from './CodeEdge'
import NodeContextMenu from './NodeContextMenu'
import GraphControls from './GraphControls'
import type { CodeNode, CodeEdge as CodeEdgeType } from '../../types'

const nodeTypes = {
  default: CodeNodeComponent,
}

const edgeTypes = {
  default: CodeEdgeComponent,
}

export default function CodeGraph() {
  const { fitView, zoomTo } = useReactFlow()

  const theme = useCodeScopeStore((state) => state.theme)
  const storeNodes = useCodeScopeStore((state) => state.nodes)
  const storeEdges = useCodeScopeStore((state) => state.edges)
  const selectedNode = useCodeScopeStore((state) => state.selectedNode)
  const layoutAlgorithm = useCodeScopeStore((state) => state.layoutAlgorithm)
  const miniMapOpen = useCodeScopeStore((state) => state.miniMapOpen)
  const setSelectedNode = useCodeScopeStore((state) => state.setSelectedNode)
  const addNodes = useCodeScopeStore((state) => state.addNodes)
  const addEdges = useCodeScopeStore((state) => state.addEdges)
  const updateNode = useCodeScopeStore((state) => state.updateNode)
  const setZoomLevel = useCodeScopeStore((state) => state.setZoomLevel)
  const addMessage = useCodeScopeStore((state) => state.addMessage)

  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    nodeId: string
  } | null>(null)
  const [isExpanding, setIsExpanding] = useState(false)

  // Sync store nodes/edges with React Flow
  useEffect(() => {
    if (storeNodes.length > 0) {
      // Apply layout if positions are not set
      const needsLayout = storeNodes.some(
        (n) => n.position.x === undefined || n.position.y === undefined
      )

      if (needsLayout) {
        const layoutedNodes = applyLayout(layoutAlgorithm, storeNodes, storeEdges)
        setNodes(layoutedNodes)
      } else {
        setNodes(storeNodes)
      }
    }
  }, [storeNodes, layoutAlgorithm, setNodes])

  useEffect(() => {
    setEdges(storeEdges)
  }, [storeEdges, setEdges])

  // Fit view when nodes change
  useEffect(() => {
    if (nodes.length > 0) {
      setTimeout(() => fitView({ duration: 500, padding: 0.2 }), 100)
    }
  }, [nodes.length])

  // Handle node click
  const onNodeClick = useCallback(
    async (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id)

      // If node is not expanded, expand it
      const codeNode = storeNodes.find((n) => n.id === node.id)
      if (codeNode && !codeNode.data.expanded) {
        setIsExpanding(true)
        try {
          const response = await expandNode(node.id)

          // Update node to expanded
          updateNode(node.id, { expanded: true })

          // Add new nodes and edges
          if (response.visualData) {
            addNodes(response.visualData.nodes)
            addEdges(response.visualData.edges)
          }

          // Add assistant message
          addMessage({
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: response.answer,
            timestamp: new Date(),
            visualData: response.visualData,
          })
        } catch (error) {
          console.error('Failed to expand node:', error)
        } finally {
          setIsExpanding(false)
        }
      }
    },
    [storeNodes, setSelectedNode, updateNode, addNodes, addEdges, addMessage]
  )

  // Handle node context menu
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault()
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        nodeId: node.id,
      })
    },
    []
  )

  // Close context menu
  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])

  // Handle zoom changes
  const onMoveEnd = useCallback(() => {
    const currentZoom = useReactFlow().getZoom()
    setZoomLevel(currentZoom)
  }, [setZoomLevel])

  return (
    <div className="relative w-full h-full" onClick={closeContextMenu}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeContextMenu={onNodeContextMenu}
        onMoveEnd={onMoveEnd}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'default',
          animated: false,
        }}
        className={theme === 'dark' ? 'bg-dark-bg' : 'bg-light-bg'}
      >
        <Background
          color={theme === 'dark' ? '#1f1f1f' : '#e5e5e5'}
          gap={20}
          size={1}
        />

        <Controls
          className={theme === 'dark' ? 'dark-controls' : 'light-controls'}
          showInteractive={false}
        />

        {miniMapOpen && (
          <MiniMap
            className={theme === 'dark' ? 'dark-minimap' : 'light-minimap'}
            nodeColor={(node) => {
              const codeNode = node as CodeNode
              return codeNode.data.highlighted ? '#00ffff' : '#666666'
            }}
            maskColor={theme === 'dark' ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.8)'}
          />
        )}

        <Panel position="top-right">
          <GraphControls />
        </Panel>

        {/* Loading indicator */}
        {isExpanding && (
          <Panel position="bottom-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`
                px-4 py-2 rounded-lg
                ${theme === 'dark' ? 'glass' : 'bg-light-panel border border-light-border'}
              `}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className={theme === 'dark' ? 'text-dark-accent-primary' : 'text-light-accent-primary'}
                >
                  ⟳
                </motion.div>
                <span className={`text-sm ${theme === 'dark' ? 'text-dark-text-primary' : 'text-light-text-primary'}`}>
                  Expanding node...
                </span>
              </div>
            </motion.div>
          </Panel>
        )}

        {/* Empty state */}
        {nodes.length === 0 && (
          <Panel position="center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <div className={`text-6xl mb-4 ${theme === 'dark' ? 'text-dark-text-muted' : 'text-light-text-muted'}`}>
                🗺️
              </div>
              <h3 className={`text-xl font-medium mb-2 ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                No visualization yet
              </h3>
              <p className={`text-sm ${theme === 'dark' ? 'text-dark-text-muted' : 'text-light-text-muted'}`}>
                Ask a question to start exploring
              </p>
            </motion.div>
          </Panel>
        )}
      </ReactFlow>

      {/* Context Menu */}
      {contextMenu && (
        <NodeContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          nodeId={contextMenu.nodeId}
          onClose={closeContextMenu}
        />
      )}
    </div>
  )
}

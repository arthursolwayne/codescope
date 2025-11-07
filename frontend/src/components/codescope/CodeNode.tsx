import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { motion } from 'framer-motion'
import type { NodeData } from '../../types'
import { useCodeScopeStore } from '../../stores/codeScopeStore'
import {
  getComplexityColor,
  getNodeTypeColor,
  getRecencyGlow,
  getDaysAgo,
} from '../../lib/colorScale'

function CodeNodeComponent({ data, selected }: NodeProps<NodeData>) {
  const theme = useCodeScopeStore((state) => state.theme)
  const zoomLevel = useCodeScopeStore((state) => state.zoomLevel)

  const complexity = data.metrics?.complexity || 0
  const complexityColor = getComplexityColor(complexity, theme)
  const bgColor = getNodeTypeColor(data.type, theme)

  // Get glow effect for recently modified files
  const daysAgo = data.metrics?.lastModified
    ? getDaysAgo(data.metrics.lastModified)
    : 999
  const glow = getRecencyGlow(daysAgo, theme)

  // Determine if we should show metrics based on zoom level
  const showMetrics = zoomLevel >= 1.0
  const showLabel = zoomLevel >= 0.5

  // Node size based on type and zoom
  const getNodeSize = () => {
    if (data.type === 'architecture') return { width: 180, height: 120 }
    if (data.type === 'module') return { width: 150, height: 100 }
    if (data.type === 'directory') return { width: 120, height: 80 }
    if (data.type === 'function') return { width: 80, height: 60 }
    return { width: 100, height: 80 }
  }

  const size = getNodeSize()

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative"
      style={{ width: size.width, height: size.height }}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />

      <div
        className={`
          w-full h-full rounded-lg border-2
          transition-all duration-200
          ${selected ? 'ring-2 ring-offset-2' : ''}
          ${data.highlighted ? 'ring-2 ring-offset-1' : ''}
          ${data.expanded ? 'shadow-xl' : 'shadow-md'}
          hover:shadow-xl cursor-pointer
        `}
        style={{
          backgroundColor: bgColor,
          borderColor: data.highlighted
            ? complexityColor
            : glow.borderColor || (theme === 'dark' ? '#1f1f1f' : '#e5e5e5'),
          boxShadow: data.highlighted
            ? `0 0 20px ${complexityColor}`
            : glow.boxShadow,
        }}
      >
        {/* Node Type Icon */}
        <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs"
          style={{ backgroundColor: complexityColor }}
        >
          {getTypeIcon(data.type)}
        </div>

        {/* Main Content */}
        <div className="flex flex-col h-full p-2 overflow-hidden">
          {/* Label */}
          {showLabel && (
            <div className={`
              font-medium text-sm truncate
              ${theme === 'dark' ? 'text-dark-text-primary' : 'text-light-text-primary'}
            `}>
              {data.label}
            </div>
          )}

          {/* Metrics */}
          {showMetrics && data.metrics && (
            <div className={`
              mt-1 text-xs space-y-1
              ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}
            `}>
              <div className="flex justify-between">
                <span>Lines:</span>
                <span className="font-mono">{data.metrics.lines}</span>
              </div>
              <div className="flex justify-between">
                <span>Complexity:</span>
                <span
                  className="font-mono font-semibold"
                  style={{ color: complexityColor }}
                >
                  {data.metrics.complexity}
                </span>
              </div>
              {data.metrics.dependencies !== undefined && (
                <div className="flex justify-between">
                  <span>Deps:</span>
                  <span className="font-mono">{data.metrics.dependencies}</span>
                </div>
              )}
            </div>
          )}

          {/* Expansion indicator */}
          {data.expanded && (
            <div className="absolute bottom-1 right-1">
              <svg
                className={theme === 'dark' ? 'text-dark-accent-primary' : 'text-light-accent-primary'}
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="currentColor"
              >
                <path d="M6 0L8 4H4L6 0ZM6 12L4 8H8L6 12ZM0 6L4 4V8L0 6ZM12 6L8 8V4L12 6Z" />
              </svg>
            </div>
          )}
        </div>

        {/* Language badge */}
        {data.language && zoomLevel >= 1.0 && (
          <div
            className={`
              absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full text-xs font-mono
              ${theme === 'dark' ? 'bg-dark-panel text-dark-text-secondary' : 'bg-light-panel text-light-text-secondary'}
            `}
          >
            {data.language}
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </motion.div>
  )
}

function getTypeIcon(type: string): string {
  switch (type) {
    case 'file':
      return '📄'
    case 'directory':
      return '📁'
    case 'function':
      return 'ƒ'
    case 'module':
      return '📦'
    case 'architecture':
      return '🏛️'
    default:
      return '•'
  }
}

export default memo(CodeNodeComponent)

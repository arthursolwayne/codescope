import { motion, AnimatePresence } from 'framer-motion'
import { useCodeScopeStore } from '../../stores/codeScopeStore'
import { expandNode, getGitHistory, analyzeCode } from '../../services/codeScopeService'
import type { ContextMenuOption } from '../../types'

interface NodeContextMenuProps {
  x: number
  y: number
  nodeId: string
  onClose: () => void
}

export default function NodeContextMenu({ x, y, nodeId, onClose }: NodeContextMenuProps) {
  const theme = useCodeScopeStore((state) => state.theme)
  const nodes = useCodeScopeStore((state) => state.nodes)
  const addNodes = useCodeScopeStore((state) => state.addNodes)
  const addEdges = useCodeScopeStore((state) => state.addEdges)
  const addMessage = useCodeScopeStore((state) => state.addMessage)
  const updateNode = useCodeScopeStore((state) => state.updateNode)

  const node = nodes.find((n) => n.id === nodeId)

  const options: ContextMenuOption[] = [
    {
      label: 'Expand Dependencies',
      icon: '🔍',
      action: async () => {
        try {
          const response = await expandNode(nodeId)
          updateNode(nodeId, { expanded: true })

          if (response.visualData) {
            addNodes(response.visualData.nodes)
            addEdges(response.visualData.edges)
          }

          addMessage({
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: response.answer,
            timestamp: new Date(),
            visualData: response.visualData,
          })
        } catch (error) {
          console.error('Failed to expand:', error)
        }
        onClose()
      },
    },
    {
      label: 'Show Callers',
      icon: '📞',
      action: async () => {
        try {
          const response = await analyzeCode({
            query: `What calls ${node?.data.label}?`,
            type: 'dependencies',
            scope: { files: [nodeId] },
          })

          if (response.visualData) {
            addNodes(response.visualData.nodes)
            addEdges(response.visualData.edges)
          }

          addMessage({
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: response.answer,
            timestamp: new Date(),
            visualData: response.visualData,
          })
        } catch (error) {
          console.error('Failed to find callers:', error)
        }
        onClose()
      },
    },
    {
      label: 'Explain Code',
      icon: '💡',
      action: async () => {
        try {
          const response = await analyzeCode({
            query: `Explain ${node?.data.label}`,
            type: 'file-analysis',
            scope: { files: [nodeId] },
          })

          addMessage({
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: response.answer,
            timestamp: new Date(),
          })
        } catch (error) {
          console.error('Failed to explain:', error)
        }
        onClose()
      },
    },
    {
      label: 'Show History',
      icon: '📅',
      action: async () => {
        try {
          const history = await getGitHistory(nodeId)

          const historyText = `Git history for ${node?.data.label}:\n\n${history.commits
            .slice(0, 10)
            .map((c) => `• ${c.date} - ${c.message} (${c.author})`)
            .join('\n')}\n\nTotal commits: ${history.commits.length}`

          addMessage({
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: historyText,
            timestamp: new Date(),
          })
        } catch (error) {
          console.error('Failed to get history:', error)
        }
        onClose()
      },
    },
    {
      label: 'Analyze Complexity',
      icon: '📊',
      action: async () => {
        try {
          const response = await analyzeCode({
            query: `Analyze complexity of ${node?.data.label}`,
            type: 'complexity-analysis',
            scope: { files: [nodeId] },
          })

          addMessage({
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: response.answer,
            timestamp: new Date(),
          })
        } catch (error) {
          console.error('Failed to analyze complexity:', error)
        }
        onClose()
      },
    },
    {
      label: 'Hide',
      icon: '👁️',
      action: () => {
        // TODO: Implement hide functionality
        onClose()
      },
      disabled: true,
    },
  ]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className={`
          fixed z-50 w-56 rounded-lg shadow-xl overflow-hidden
          ${theme === 'dark' ? 'glass' : 'bg-light-panel border border-light-border'}
        `}
        style={{
          left: x,
          top: y,
        }}
      >
        {/* Header */}
        <div className={`
          px-3 py-2 border-b
          ${theme === 'dark' ? 'border-dark-border' : 'border-light-border'}
        `}>
          <div className={`text-xs font-medium truncate ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            {node?.data.label}
          </div>
        </div>

        {/* Options */}
        <div className="py-1">
          {options.map((option, index) => (
            <button
              key={index}
              onClick={option.action}
              disabled={option.disabled}
              className={`
                w-full px-3 py-2 text-left text-sm
                flex items-center gap-2
                transition-colors duration-150
                ${option.disabled
                  ? 'opacity-50 cursor-not-allowed'
                  : theme === 'dark'
                    ? 'text-dark-text-primary hover:bg-dark-hover'
                    : 'text-light-text-primary hover:bg-light-hover'
                }
              `}
            >
              <span>{option.icon}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

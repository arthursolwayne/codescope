import { motion } from 'framer-motion'
import { useCodeScopeStore } from '../../stores/codeScopeStore'
import type { VisualizationMode, LayoutAlgorithm } from '../../types'

export default function GraphControls() {
  const theme = useCodeScopeStore((state) => state.theme)
  const visualizationMode = useCodeScopeStore((state) => state.visualizationMode)
  const layoutAlgorithm = useCodeScopeStore((state) => state.layoutAlgorithm)
  const miniMapOpen = useCodeScopeStore((state) => state.miniMapOpen)
  const setVisualizationMode = useCodeScopeStore((state) => state.setVisualizationMode)
  const setLayoutAlgorithm = useCodeScopeStore((state) => state.setLayoutAlgorithm)
  const toggleMiniMap = useCodeScopeStore((state) => state.toggleMiniMap)
  const toggleTheme = useCodeScopeStore((state) => state.toggleTheme)
  const resetGraph = useCodeScopeStore((state) => state.resetGraph)
  const clearMessages = useCodeScopeStore((state) => state.clearMessages)

  const visualizationModes: { value: VisualizationMode; label: string; icon: string }[] = [
    { value: 'dependency', label: 'Dependencies', icon: '🔗' },
    { value: 'call', label: 'Call Graph', icon: '📞' },
    { value: 'architecture', label: 'Architecture', icon: '🏛️' },
    { value: 'complexity', label: 'Complexity', icon: '📊' },
    { value: 'change', label: 'Changes', icon: '📅' },
  ]

  const layouts: { value: LayoutAlgorithm; label: string; icon: string }[] = [
    { value: 'force', label: 'Force', icon: '⚡' },
    { value: 'hierarchical', label: 'Hierarchical', icon: '📊' },
    { value: 'circular', label: 'Circular', icon: '⭕' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`
        p-3 rounded-lg space-y-3
        ${theme === 'dark' ? 'glass' : 'bg-light-panel border border-light-border'}
      `}
    >
      {/* Theme Toggle */}
      <div>
        <div className={`text-xs font-medium mb-2 ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          Theme
        </div>
        <button
          onClick={toggleTheme}
          className={`
            w-full px-3 py-2 rounded text-sm
            transition-colors duration-200
            ${theme === 'dark'
              ? 'bg-dark-hover text-dark-text-primary hover:bg-dark-border'
              : 'bg-light-hover text-light-text-primary hover:bg-light-border'
            }
          `}
        >
          {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
        </button>
      </div>

      {/* Visualization Mode */}
      <div>
        <div className={`text-xs font-medium mb-2 ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          Visualization
        </div>
        <div className="space-y-1">
          {visualizationModes.map((mode) => (
            <button
              key={mode.value}
              onClick={() => setVisualizationMode(mode.value)}
              className={`
                w-full px-3 py-2 rounded text-sm text-left
                flex items-center gap-2
                transition-colors duration-200
                ${visualizationMode === mode.value
                  ? theme === 'dark'
                    ? 'bg-dark-accent-primary text-dark-bg'
                    : 'bg-light-accent-primary text-white'
                  : theme === 'dark'
                    ? 'hover:bg-dark-hover text-dark-text-primary'
                    : 'hover:bg-light-hover text-light-text-primary'
                }
              `}
            >
              <span>{mode.icon}</span>
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Layout Algorithm */}
      <div>
        <div className={`text-xs font-medium mb-2 ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          Layout
        </div>
        <div className="space-y-1">
          {layouts.map((layout) => (
            <button
              key={layout.value}
              onClick={() => setLayoutAlgorithm(layout.value)}
              className={`
                w-full px-3 py-2 rounded text-sm text-left
                flex items-center gap-2
                transition-colors duration-200
                ${layoutAlgorithm === layout.value
                  ? theme === 'dark'
                    ? 'bg-dark-accent-primary text-dark-bg'
                    : 'bg-light-accent-primary text-white'
                  : theme === 'dark'
                    ? 'hover:bg-dark-hover text-dark-text-primary'
                    : 'hover:bg-light-hover text-light-text-primary'
                }
              `}
            >
              <span>{layout.icon}</span>
              <span>{layout.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Other Controls */}
      <div className="pt-2 border-t border-current opacity-20" />

      <button
        onClick={toggleMiniMap}
        className={`
          w-full px-3 py-2 rounded text-sm
          transition-colors duration-200
          ${theme === 'dark'
            ? 'hover:bg-dark-hover text-dark-text-primary'
            : 'hover:bg-light-hover text-light-text-primary'
          }
        `}
      >
        {miniMapOpen ? '🗺️ Hide Mini Map' : '🗺️ Show Mini Map'}
      </button>

      <button
        onClick={() => {
          if (confirm('Clear all messages and reset graph?')) {
            clearMessages()
            resetGraph()
          }
        }}
        className={`
          w-full px-3 py-2 rounded text-sm
          transition-colors duration-200
          ${theme === 'dark'
            ? 'hover:bg-red-500/20 text-red-400'
            : 'hover:bg-red-500/10 text-red-600'
          }
        `}
      >
        🗑️ Reset
      </button>
    </motion.div>
  )
}

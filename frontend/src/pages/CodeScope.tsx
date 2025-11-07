import { ReactFlowProvider } from 'reactflow'
import { motion } from 'framer-motion'
import { useCodeScopeStore } from '../stores/codeScopeStore'
import ChatPanel from '../components/codescope/ChatPanel'
import CodeGraph from '../components/codescope/CodeGraph'

export default function CodeScope() {
  const theme = useCodeScopeStore((state) => state.theme)
  const sidebarOpen = useCodeScopeStore((state) => state.sidebarOpen)
  const toggleSidebar = useCodeScopeStore((state) => state.toggleSidebar)

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col ${theme === 'dark' ? 'bg-dark-bg' : 'bg-light-bg'}`}>
      {/* Header */}
      <header className={`
        px-6 py-4 border-b flex items-center justify-between
        ${theme === 'dark' ? 'border-dark-border bg-dark-panel' : 'border-light-border bg-light-panel'}
      `}>
        <div className="flex items-center gap-3">
          <div className={`text-2xl ${theme === 'dark' ? 'text-dark-accent-primary' : 'text-light-accent-primary'}`}>
            🔍
          </div>
          <div>
            <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-dark-text-primary' : 'text-light-text-primary'}`}>
              CodeScope
            </h1>
            <p className={`text-xs ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
              Visual Code Explorer
            </p>
          </div>
        </div>

        <button
          onClick={toggleSidebar}
          className={`
            px-4 py-2 rounded-lg text-sm font-medium
            transition-colors duration-200
            ${theme === 'dark'
              ? 'glass text-dark-text-primary hover:bg-dark-hover'
              : 'bg-light-bg text-light-text-primary border border-light-border hover:bg-light-hover'
            }
          `}
        >
          {sidebarOpen ? '◀ Hide Chat' : '▶ Show Chat'}
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Panel */}
        <motion.div
          initial={false}
          animate={{
            width: sidebarOpen ? '480px' : '0px',
            opacity: sidebarOpen ? 1 : 0,
          }}
          transition={{ duration: 0.3 }}
          className={`
            h-full overflow-hidden border-r
            ${theme === 'dark' ? 'border-dark-border' : 'border-light-border'}
          `}
        >
          {sidebarOpen && <ChatPanel />}
        </motion.div>

        {/* Graph Panel */}
        <div className="flex-1 h-full">
          <ReactFlowProvider>
            <CodeGraph />
          </ReactFlowProvider>
        </div>
      </div>

      {/* Footer */}
      <footer className={`
        px-6 py-2 border-t text-xs flex items-center justify-between
        ${theme === 'dark'
          ? 'border-dark-border bg-dark-panel text-dark-text-muted'
          : 'border-light-border bg-light-panel text-light-text-muted'
        }
      `}>
        <div>
          Powered by Claude Code CLI
        </div>
        <div className="flex items-center gap-4">
          <span>Press ? for help</span>
          <span>•</span>
          <span>v1.0.0</span>
        </div>
      </footer>
    </div>
  )
}

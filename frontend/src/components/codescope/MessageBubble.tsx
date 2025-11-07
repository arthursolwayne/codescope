import { motion } from 'framer-motion'
import type { Message } from '../../types'
import { useCodeScopeStore } from '../../stores/codeScopeStore'

interface MessageBubbleProps {
  message: Message
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const theme = useCodeScopeStore((state) => state.theme)
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`
          max-w-[80%] rounded-lg px-4 py-3
          ${isUser
            ? theme === 'dark'
              ? 'bg-dark-accent-primary text-dark-bg'
              : 'bg-light-accent-primary text-white'
            : theme === 'dark'
              ? 'glass text-dark-text-primary'
              : 'bg-light-panel text-light-text-primary border border-light-border'
          }
        `}
      >
        {/* Message content */}
        <div className="text-sm whitespace-pre-wrap break-words">
          {message.content}
          {message.isStreaming && (
            <motion.span
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="inline-block ml-1"
            >
              ▋
            </motion.span>
          )}
        </div>

        {/* Timestamp */}
        <div
          className={`
            text-xs mt-2
            ${isUser
              ? 'opacity-70'
              : theme === 'dark'
                ? 'text-dark-text-muted'
                : 'text-light-text-muted'
            }
          `}
        >
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>

        {/* Visual data indicator */}
        {message.visualData && (
          <div className="mt-2 pt-2 border-t border-current opacity-50">
            <div className="text-xs flex items-center gap-2">
              <span>📊</span>
              <span>
                {message.visualData.nodes.length} nodes,{' '}
                {message.visualData.edges.length} edges
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

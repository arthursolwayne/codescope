import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCodeScopeStore } from '../../stores/codeScopeStore'
import { analyzeCodeStreaming } from '../../services/codeScopeService'
import MessageBubble from './MessageBubble'
import type { Message, AnalysisResponse } from '../../types'

const SUGGESTED_QUERIES = [
  'Show me the overall architecture',
  'Where is authentication handled?',
  'What are the most complex files?',
  'Show files modified in the last week',
  'Find all database queries',
  'Explain the routing structure',
]

export default function ChatPanel() {
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const theme = useCodeScopeStore((state) => state.theme)
  const messages = useCodeScopeStore((state) => state.messages)
  const isLoading = useCodeScopeStore((state) => state.isLoading)
  const addMessage = useCodeScopeStore((state) => state.addMessage)
  const updateMessage = useCodeScopeStore((state) => state.updateMessage)
  const setIsLoading = useCodeScopeStore((state) => state.setIsLoading)
  const applyVisualData = useCodeScopeStore((state) => state.applyVisualData)

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = async (query: string) => {
    if (!query.trim() || isLoading) return

    setError(null)
    setInput('')

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date(),
    }
    addMessage(userMessage)

    // Add assistant message (streaming)
    const assistantMessageId = `assistant-${Date.now()}`
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    }
    addMessage(assistantMessage)
    setIsLoading(true)

    try {
      await analyzeCodeStreaming(
        {
          query,
          type: 'semantic-search',
        },
        // onChunk
        (chunk: string) => {
          updateMessage(assistantMessageId, {
            content: (messages.find((m) => m.id === assistantMessageId)?.content || '') + chunk,
            isStreaming: true,
          })
        },
        // onComplete
        (response: AnalysisResponse) => {
          updateMessage(assistantMessageId, {
            content: response.answer,
            isStreaming: false,
            visualData: response.visualData,
          })

          // Apply visual data to graph
          if (response.visualData) {
            applyVisualData(response.visualData)
          }

          setIsLoading(false)
        },
        // onError
        (error: Error) => {
          setError(error.message)
          updateMessage(assistantMessageId, {
            content: '❌ Error: ' + error.message,
            isStreaming: false,
          })
          setIsLoading(false)
        }
      )
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      updateMessage(assistantMessageId, {
        content: '❌ Error: ' + errorMessage,
        isStreaming: false,
      })
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(input)
    }
  }

  return (
    <div className={`
      flex flex-col h-full
      ${theme === 'dark' ? 'bg-dark-panel' : 'bg-light-panel'}
    `}>
      {/* Header */}
      <div className={`
        px-6 py-4 border-b
        ${theme === 'dark' ? 'border-dark-border' : 'border-light-border'}
      `}>
        <h2 className={`
          text-xl font-semibold
          ${theme === 'dark' ? 'text-dark-text-primary' : 'text-light-text-primary'}
        `}>
          Code Explorer
        </h2>
        <p className={`
          text-sm mt-1
          ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}
        `}>
          Ask questions about your codebase
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-custom">
        <AnimatePresence>
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center"
            >
              <div className={`
                text-center mb-8
                ${theme === 'dark' ? 'text-dark-text-secondary' : 'text-light-text-secondary'}
              `}>
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="text-lg font-medium mb-2">Start exploring</h3>
                <p className="text-sm">Try asking a question below</p>
              </div>

              {/* Suggested queries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full max-w-2xl">
                {SUGGESTED_QUERIES.map((query, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => handleSubmit(query)}
                    className={`
                      px-4 py-3 rounded-lg text-sm text-left
                      transition-all duration-200
                      ${theme === 'dark'
                        ? 'glass hover:bg-dark-hover text-dark-text-primary'
                        : 'bg-light-bg hover:bg-light-hover text-light-text-primary border border-light-border'
                      }
                    `}
                  >
                    {query}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Error message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-6 py-2 bg-red-500/10 border-t border-red-500/20"
        >
          <p className="text-sm text-red-500">{error}</p>
        </motion.div>
      )}

      {/* Input */}
      <div className={`
        px-6 py-4 border-t
        ${theme === 'dark' ? 'border-dark-border' : 'border-light-border'}
      `}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your codebase..."
            disabled={isLoading}
            className={`
              flex-1 px-4 py-3 rounded-lg
              font-sans text-sm
              transition-all duration-200
              ${theme === 'dark'
                ? 'glass text-dark-text-primary placeholder:text-dark-text-muted focus:ring-2 focus:ring-dark-accent-primary'
                : 'bg-light-bg text-light-text-primary placeholder:text-light-text-muted border border-light-border focus:ring-2 focus:ring-light-accent-primary'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
              outline-none
            `}
          />
          <button
            onClick={() => handleSubmit(input)}
            disabled={!input.trim() || isLoading}
            className={`
              px-6 py-3 rounded-lg font-medium text-sm
              transition-all duration-200
              ${theme === 'dark'
                ? 'bg-dark-accent-primary text-dark-bg hover:bg-dark-accent-primary/90'
                : 'bg-light-accent-primary text-white hover:bg-light-accent-primary/90'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                ⟳
              </motion.div>
            ) : (
              '→'
            )}
          </button>
        </div>

        {/* Keyboard hint */}
        <p className={`
          text-xs mt-2
          ${theme === 'dark' ? 'text-dark-text-muted' : 'text-light-text-muted'}
        `}>
          Press Enter to send, Shift + Enter for new line
        </p>
      </div>
    </div>
  )
}

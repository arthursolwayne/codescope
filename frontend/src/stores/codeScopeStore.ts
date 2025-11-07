import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type {
  CodeNode,
  CodeEdge,
  Message,
  Theme,
  VisualizationMode,
  LayoutAlgorithm,
  FilterOptions,
} from '../types'

interface CodeScopeState {
  // Graph state
  nodes: CodeNode[]
  edges: CodeEdge[]
  selectedNode: string | null
  highlightedNodes: string[]
  visualizationMode: VisualizationMode
  layoutAlgorithm: LayoutAlgorithm
  zoomLevel: number

  // Chat state
  messages: Message[]
  isLoading: boolean
  sessionId: string | null

  // UI state
  theme: Theme
  sidebarOpen: boolean
  miniMapOpen: boolean
  searchQuery: string
  filterOptions: FilterOptions

  // Graph actions
  setNodes: (nodes: CodeNode[]) => void
  setEdges: (edges: CodeEdge[]) => void
  addNodes: (nodes: CodeNode[]) => void
  addEdges: (edges: CodeEdge[]) => void
  updateNode: (nodeId: string, data: Partial<CodeNode['data']>) => void
  setSelectedNode: (nodeId: string | null) => void
  setHighlightedNodes: (nodeIds: string[]) => void
  expandNode: (nodeId: string) => void
  collapseNode: (nodeId: string) => void
  setVisualizationMode: (mode: VisualizationMode) => void
  setLayoutAlgorithm: (algorithm: LayoutAlgorithm) => void
  setZoomLevel: (level: number) => void

  // Chat actions
  addMessage: (message: Message) => void
  updateMessage: (messageId: string, content: Partial<Message>) => void
  setIsLoading: (loading: boolean) => void
  setSessionId: (sessionId: string | null) => void
  clearMessages: () => void

  // UI actions
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
  toggleSidebar: () => void
  toggleMiniMap: () => void
  setSearchQuery: (query: string) => void
  setFilterOptions: (options: FilterOptions) => void

  // Combined actions
  resetGraph: () => void
  applyVisualData: (data: {
    nodes?: CodeNode[]
    edges?: CodeEdge[]
    highlightedNodes?: string[]
    focusNode?: string
  }) => void
}

export const useCodeScopeStore = create<CodeScopeState>()(
  devtools(
    (set, get) => ({
      // Initial state
      nodes: [],
      edges: [],
      selectedNode: null,
      highlightedNodes: [],
      visualizationMode: 'dependency',
      layoutAlgorithm: 'force',
      zoomLevel: 1.0,

      messages: [],
      isLoading: false,
      sessionId: null,

      theme: (localStorage.getItem('theme') as Theme) || 'dark',
      sidebarOpen: true,
      miniMapOpen: true,
      searchQuery: '',
      filterOptions: {},

      // Graph actions
      setNodes: (nodes) => set({ nodes }),

      setEdges: (edges) => set({ edges }),

      addNodes: (newNodes) =>
        set((state) => {
          const existingIds = new Set(state.nodes.map((n) => n.id))
          const uniqueNewNodes = newNodes.filter((n) => !existingIds.has(n.id))
          return { nodes: [...state.nodes, ...uniqueNewNodes] }
        }),

      addEdges: (newEdges) =>
        set((state) => {
          const existingIds = new Set(state.edges.map((e) => e.id))
          const uniqueNewEdges = newEdges.filter((e) => !existingIds.has(e.id))
          return { edges: [...state.edges, ...uniqueNewEdges] }
        }),

      updateNode: (nodeId, data) =>
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
          ),
        })),

      setSelectedNode: (nodeId) => set({ selectedNode: nodeId }),

      setHighlightedNodes: (nodeIds) => set({ highlightedNodes: nodeIds }),

      expandNode: (nodeId) =>
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === nodeId
              ? { ...node, data: { ...node.data, expanded: true } }
              : node
          ),
        })),

      collapseNode: (nodeId) =>
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === nodeId
              ? { ...node, data: { ...node.data, expanded: false } }
              : node
          ),
        })),

      setVisualizationMode: (mode) => set({ visualizationMode: mode }),

      setLayoutAlgorithm: (algorithm) => set({ layoutAlgorithm: algorithm }),

      setZoomLevel: (level) => set({ zoomLevel: level }),

      // Chat actions
      addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),

      updateMessage: (messageId, content) =>
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === messageId ? { ...msg, ...content } : msg
          ),
        })),

      setIsLoading: (loading) => set({ isLoading: loading }),

      setSessionId: (sessionId) => set({ sessionId }),

      clearMessages: () => set({ messages: [], sessionId: null }),

      // UI actions
      toggleTheme: () =>
        set((state) => {
          const newTheme = state.theme === 'dark' ? 'light' : 'dark'
          localStorage.setItem('theme', newTheme)
          // Update document class for Tailwind
          if (newTheme === 'light') {
            document.body.classList.add('light')
          } else {
            document.body.classList.remove('light')
          }
          return { theme: newTheme }
        }),

      setTheme: (theme) => {
        localStorage.setItem('theme', theme)
        if (theme === 'light') {
          document.body.classList.add('light')
        } else {
          document.body.classList.remove('light')
        }
        set({ theme })
      },

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      toggleMiniMap: () => set((state) => ({ miniMapOpen: !state.miniMapOpen })),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setFilterOptions: (options) => set({ filterOptions: options }),

      // Combined actions
      resetGraph: () =>
        set({
          nodes: [],
          edges: [],
          selectedNode: null,
          highlightedNodes: [],
        }),

      applyVisualData: (data) =>
        set((state) => {
          const updates: Partial<CodeScopeState> = {}

          if (data.nodes) {
            // Merge new nodes with existing ones
            const existingIds = new Set(state.nodes.map((n) => n.id))
            const uniqueNewNodes = data.nodes.filter((n) => !existingIds.has(n.id))
            updates.nodes = [...state.nodes, ...uniqueNewNodes]
          }

          if (data.edges) {
            // Merge new edges with existing ones
            const existingIds = new Set(state.edges.map((e) => e.id))
            const uniqueNewEdges = data.edges.filter((e) => !existingIds.has(e.id))
            updates.edges = [...state.edges, ...uniqueNewEdges]
          }

          if (data.highlightedNodes) {
            updates.highlightedNodes = data.highlightedNodes
          }

          if (data.focusNode) {
            updates.selectedNode = data.focusNode
          }

          return updates
        }),
    }),
    { name: 'CodeScope' }
  )
)

// Initialize theme on load
const theme = useCodeScopeStore.getState().theme
if (theme === 'light') {
  document.body.classList.add('light')
}

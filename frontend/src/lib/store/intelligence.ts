// src/lib/store/intelligence.ts
import { create } from 'zustand'

export interface HexagonData {
  h3Index: string
  threatScore: number
  incidentCount30d: number
  confidence: number
  region: string
}

export interface Alert {
  id: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  region: string
  message: string
  anomalyScore: number
  timestamp: string
  dismissed: boolean
}

export interface RAGMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: Array<{ sourceId: string; text: string; confidence: number }>
  confidence?: number
  agentTrace?: string[]
  timestamp: string
}

export interface GraphNode {
  id: string
  type: string
  name: string
  riskScore?: number
  properties: Record<string, unknown>
}

export interface GraphEdge {
  source: string
  target: string
  type: string
  weight: number
}

interface IntelligenceStore {
  // Heatmap
  hexagons: HexagonData[]
  heatmapLoading: boolean
  setHexagons: (hexagons: HexagonData[]) => void
  setHeatmapLoading: (loading: boolean) => void

  // Alerts
  alerts: Alert[]
  unreadCount: number
  addAlert: (alert: Alert) => void
  dismissAlert: (id: string) => void
  markAllRead: () => void

  // RAG Chat
  ragMessages: RAGMessage[]
  ragLoading: boolean
  turboMode: boolean
  addRAGMessage: (msg: RAGMessage) => void
  setRAGLoading: (loading: boolean) => void
  setTurboMode: (enabled: boolean) => void
  clearChat: () => void

  // Knowledge Graph
  graphNodes: GraphNode[]
  graphEdges: GraphEdge[]
  selectedNode: GraphNode | null
  setGraphData: (nodes: GraphNode[], edges: GraphEdge[]) => void
  setSelectedNode: (node: GraphNode | null) => void
}

export const useIntelligenceStore = create<IntelligenceStore>((set) => ({
  hexagons: [], heatmapLoading: false,
  setHexagons: (hexagons) => set({ hexagons }),
  setHeatmapLoading: (heatmapLoading) => set({ heatmapLoading }),

  alerts: [], unreadCount: 0,
  addAlert: (alert) =>
    set((s) => {
      if (s.alerts.some(a => a.id === alert.id)) return s
      return { alerts: [alert, ...s.alerts], unreadCount: s.unreadCount + 1 }
    }),
  dismissAlert: (id) =>
    set((s) => ({ alerts: s.alerts.map(a => a.id === id ? { ...a, dismissed: true } : a) })),
  markAllRead: () => set({ unreadCount: 0 }),

  ragMessages: [], ragLoading: false, turboMode: false,
  addRAGMessage: (msg) => set((s) => ({ ragMessages: [...s.ragMessages, msg] })),
  setRAGLoading: (ragLoading) => set({ ragLoading }),
  setTurboMode: (turboMode) => set({ turboMode }),
  clearChat: () => set({ ragMessages: [] }),

  graphNodes: [], graphEdges: [], selectedNode: null,
  setGraphData: (graphNodes, graphEdges) => set({ graphNodes, graphEdges }),
  setSelectedNode: (selectedNode) => set({ selectedNode }),
}))

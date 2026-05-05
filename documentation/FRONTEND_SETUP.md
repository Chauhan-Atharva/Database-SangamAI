# BharatSangam AI — Frontend Setup Guide

> **Antigravity IDE / Cursor / VS Code:** Open `frontend/` as your workspace root. All paths below are relative to `frontend/`.

---

## Table of Contents

1. [Directory Structure](#1-directory-structure)
2. [Environment Setup](#2-environment-setup)
3. [Dependencies](#3-dependencies)
4. [Component Reference](#4-component-reference)
5. [Pages & Routing](#5-pages--routing)
6. [State Management (Zustand)](#6-state-management-zustand)
7. [API Client](#7-api-client)
8. [Real-time (Socket.IO)](#8-real-time-socketio)
9. [Key Component Implementations](#9-key-component-implementations)
10. [Running Locally](#10-running-locally)
11. [Running with Docker](#11-running-with-docker)
12. [Environment Variables](#12-environment-variables)

---

## 1. Directory Structure

```
frontend/
├── src/
│   ├── app/                               # Next.js 14 App Router
│   │   ├── layout.tsx                     # Root layout (fonts, providers)
│   │   ├── page.tsx                       # Landing / redirect to login
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx               # Login form (Aadhaar or email/password)
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                 # Sidebar + Navbar shell
│   │   │   ├── intelligence/
│   │   │   │   ├── page.tsx               # Intel overview (metric cards + summary)
│   │   │   │   ├── heatmap/
│   │   │   │   │   └── page.tsx           # Threat heatmap (MapLibre GL)
│   │   │   │   ├── graph/
│   │   │   │   │   └── page.tsx           # Knowledge graph explorer (AntV G6)
│   │   │   │   ├── rag/
│   │   │   │   │   └── page.tsx           # RAG analyst chat interface
│   │   │   │   ├── alerts/
│   │   │   │   │   └── page.tsx           # Real-time alert feed
│   │   │   │   ├── timeline/
│   │   │   │   │   └── page.tsx           # Event timeline visualization
│   │   │   │   └── quantum/
│   │   │   │       └── page.tsx           # Quantum Turbo Mode panel
│   │   │   └── governance/
│   │   │       ├── page.tsx               # Governance overview
│   │   │       ├── complaints/
│   │   │       │   └── page.tsx           # Complaint tracker
│   │   │       ├── schemes/
│   │   │       │   └── page.tsx           # Scheme beneficiary map
│   │   │       ├── sentiment/
│   │   │       │   └── page.tsx           # Multilingual sentiment dashboard
│   │   │       └── workers/
│   │   │           └── page.tsx           # Worker management dashboard
│   │   └── citizen/                       # Tier 1 citizen portal
│   │       ├── page.tsx
│   │       └── complaints/
│   │           └── page.tsx
│   │
│   ├── components/
│   │   ├── intelligence/
│   │   │   ├── ThreatHeatmap.tsx          # MapLibre GL choropleth
│   │   │   ├── KnowledgeGraph.tsx         # @antv/g6 explorer
│   │   │   ├── RAGChat.tsx                # Analyst copilot chat
│   │   │   ├── AlertFeed.tsx              # Real-time anomaly feed
│   │   │   ├── Timeline.tsx               # ECharts timeline
│   │   │   ├── QuantumPanel.tsx           # Turbo mode comparison panel
│   │   │   ├── WhatIfSimulator.tsx        # Scenario simulation UI
│   │   │   └── PredictionCard.tsx         # Regional risk prediction card
│   │   ├── governance/
│   │   │   ├── ComplaintTracker.tsx       # Kanban-style complaint tracker
│   │   │   ├── SentimentMap.tsx           # Choropleth sentiment at booth level
│   │   │   ├── SchemeMap.tsx              # Beneficiary coverage map
│   │   │   └── WorkerDashboard.tsx        # Worker task + performance table
│   │   └── shared/
│   │       ├── Navbar.tsx                 # Top nav with user info + tier badge
│   │       ├── Sidebar.tsx                # Collapsible navigation sidebar
│   │       ├── MetricCard.tsx             # KPI stat card
│   │       ├── CitationBadge.tsx          # RAG citation inline badge
│   │       ├── TierGuard.tsx              # Hide UI for insufficient tier
│   │       ├── AlertBanner.tsx            # Real-time alert banner
│   │       └── LoadingSpinner.tsx
│   │
│   ├── lib/
│   │   ├── api.ts                         # Typed fetch wrapper (all API calls)
│   │   ├── socket.ts                      # Socket.IO client singleton
│   │   └── store/
│   │       ├── intelligence.ts            # Zustand: heatmap, graph, alerts, RAG
│   │       ├── governance.ts              # Zustand: complaints, schemes, workers
│   │       └── user.ts                    # Zustand: auth, tier, token
│   │
│   └── types/
│       ├── graph.ts                       # GraphNode, GraphEdge types
│       ├── intelligence.ts                # Alert, Prediction, RAGResponse types
│       └── governance.ts                  # Complaint, Scheme, Worker types
│
├── public/
│   ├── india-districts.geojson            # India district boundaries
│   └── logo.svg
├── Dockerfile
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 2. Environment Setup

Create `frontend/.env.local`:

```bash
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=http://localhost:8000

# MapLibre / map tiles (free OSM tiles — no key needed)
NEXT_PUBLIC_MAP_STYLE=https://demotiles.maplibre.org/style.json

# App
NEXT_PUBLIC_APP_NAME=BharatSangam AI
NEXT_PUBLIC_APP_ENV=development
```

---

## 3. Dependencies

**`package.json`** dependencies section:

```json
{
  "dependencies": {
    "next": "14.2.18",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "typescript": "5.6.3",

    "zustand": "^5.0.1",
    "socket.io-client": "^4.8.1",
    "axios": "^1.7.7",

    "@antv/g6": "^5.0.24",
    "maplibre-gl": "^4.7.1",
    "echarts": "^5.5.1",
    "echarts-for-react": "^3.0.2",
    "d3": "^7.9.0",

    "@radix-ui/react-dialog": "^1.1.2",
    "@radix-ui/react-dropdown-menu": "^2.1.2",
    "@radix-ui/react-select": "^2.1.2",
    "@radix-ui/react-tabs": "^1.1.1",
    "@radix-ui/react-toast": "^1.2.2",
    "@radix-ui/react-tooltip": "^1.1.3",

    "tailwindcss": "^3.4.14",
    "lucide-react": "^0.460.0",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0"
  },
  "devDependencies": {
    "@types/node": "^22.9.0",
    "@types/react": "^18.3.12",
    "@types/d3": "^7.4.3",
    "eslint": "^8.57.1",
    "eslint-config-next": "14.2.18",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.6.2",
    "jest": "^29.7.0"
  }
}
```

Install:
```bash
npm install
```

---

## 4. Component Reference

### Intelligence Components

| Component | Location | Purpose | Key Props |
|-----------|----------|---------|-----------|
| `ThreatHeatmap` | `components/intelligence/` | MapLibre GL choropleth of H3 threat scores | `hexagons[]`, `onRegionClick` |
| `KnowledgeGraph` | `components/intelligence/` | AntV G6 interactive entity graph | `nodes[]`, `edges[]`, `onNodeClick` |
| `RAGChat` | `components/intelligence/` | Analyst copilot with citation rendering | `onSubmit`, `turboMode` |
| `AlertFeed` | `components/intelligence/` | Real-time Socket.IO alert list | `alerts[]`, `onDismiss` |
| `Timeline` | `components/intelligence/` | ECharts event timeline | `events[]`, `dateRange` |
| `QuantumPanel` | `components/intelligence/` | Classical vs quantum comparison | `classicalRisk`, `quantumRisk` |
| `WhatIfSimulator` | `components/intelligence/` | Scenario sliders + prediction output | `baseFeatures`, `onSimulate` |
| `PredictionCard` | `components/intelligence/` | District risk score card | `district`, `state`, `risk` |

### Governance Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `ComplaintTracker` | `components/governance/` | Kanban: Open → Assigned → In Progress → Resolved |
| `SentimentMap` | `components/governance/` | Booth-level sentiment choropleth |
| `SchemeMap` | `components/governance/` | Scheme coverage + beneficiary count map |
| `WorkerDashboard` | `components/governance/` | Task assignment + performance scoring table |

### Shared Components

| Component | Purpose |
|-----------|---------|
| `Navbar` | Top navigation with user tier badge + alerts bell |
| `Sidebar` | Collapsible nav: Intelligence / Governance / Admin |
| `MetricCard` | KPI display: value, delta, trend sparkline |
| `CitationBadge` | Inline RAG citation with source popup |
| `TierGuard` | Wrapper that hides children if `user.tier < requiredTier` |
| `AlertBanner` | Socket.IO-driven floating alert notification |

---

## 5. Pages & Routing

### `app/(dashboard)/intelligence/page.tsx` — Intelligence Overview

```tsx
// app/(dashboard)/intelligence/page.tsx
import { MetricCard } from '@/components/shared/MetricCard'
import { AlertFeed } from '@/components/intelligence/AlertFeed'
import { PredictionCard } from '@/components/intelligence/PredictionCard'
import { TierGuard } from '@/components/shared/TierGuard'

export default function IntelligencePage() {
  return (
    <TierGuard requiredTier={2}>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-100">
          Intelligence Overview
        </h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Active Alerts"
            value="12"
            delta="+3 today"
            trend="up"
            severity="high"
          />
          <MetricCard
            title="High-Risk Districts"
            value="7"
            delta="J&K: 4, Manipur: 3"
            trend="stable"
          />
          <MetricCard
            title="Entities Tracked"
            value="2,847"
            delta="+24 this week"
            trend="up"
          />
          <MetricCard
            title="RAG Queries Today"
            value="143"
            delta="Avg confidence: 0.87"
            trend="stable"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Alert Feed */}
          <div className="lg:col-span-1">
            <AlertFeed limit={10} />
          </div>
          {/* Right: Top Predictions */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            <PredictionCard district="Kupwara" state="J&K" />
            <PredictionCard district="Rajouri" state="J&K" />
            <PredictionCard district="Manipur Valley" state="Manipur" />
            <PredictionCard district="Baramulla" state="J&K" />
          </div>
        </div>
      </div>
    </TierGuard>
  )
}
```

### `app/(dashboard)/intelligence/rag/page.tsx` — RAG Analyst Chat

```tsx
// app/(dashboard)/intelligence/rag/page.tsx
'use client'
import { RAGChat } from '@/components/intelligence/RAGChat'
import { TierGuard } from '@/components/shared/TierGuard'

export default function RAGPage() {
  return (
    <TierGuard requiredTier={2}>
      <div className="h-[calc(100vh-4rem)] flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <h1 className="text-xl font-semibold text-slate-100">
            Analyst Copilot
          </h1>
          <p className="text-sm text-slate-400">
            Natural language queries — every answer cites sources from
            the knowledge graph.
          </p>
        </div>
        <div className="flex-1 overflow-hidden">
          <RAGChat />
        </div>
      </div>
    </TierGuard>
  )
}
```

---

## 6. State Management (Zustand)

### `lib/store/user.ts` — Auth Store

```typescript
// lib/store/user.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  email: string
  tier: 1 | 2 | 3 | 4
  orgId?: string
  name: string
}

interface UserStore {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  login: (user: User, token: string, refreshToken: string) => void
  logout: () => void
  updateToken: (token: string) => void
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      login: (user, token, refreshToken) =>
        set({ user, token, refreshToken, isAuthenticated: true }),
      logout: () =>
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false }),
      updateToken: (token) => set({ token }),
    }),
    { name: 'bharatsangam-user' }
  )
)
```

### `lib/store/intelligence.ts` — Intelligence Store

```typescript
// lib/store/intelligence.ts
import { create } from 'zustand'

interface HexagonData {
  h3Index: string
  threatScore: number
  incidentCount30d: number
  confidence: number
  region: string
}

interface Alert {
  id: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  region: string
  message: string
  anomalyScore: number
  timestamp: string
  dismissed: boolean
}

interface RAGMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: Array<{ sourceId: string; text: string; confidence: number }>
  confidence?: number
  agentTrace?: string[]
  timestamp: string
}

interface GraphNode {
  id: string
  type: string
  name: string
  riskScore?: number
  properties: Record<string, unknown>
}

interface GraphEdge {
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
    set((s) => ({ alerts: [alert, ...s.alerts], unreadCount: s.unreadCount + 1 })),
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
```

---

## 7. API Client

### `lib/api.ts` — Typed API Client

```typescript
// lib/api.ts
import { useUserStore } from './store/user'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

class APIClient {
  private getHeaders(): HeadersInit {
    const token = useUserStore.getState().token
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`)
    if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
    const res = await fetch(url.toString(), { headers: this.getHeaders() })
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
    return res.json()
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
    return res.json()
  }

  async put<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
    return res.json()
  }

  // Intelligence endpoints
  intel = {
    getHeatmap: (state?: string, days = 30) =>
      this.get('/api/v1/intel/heatmap', { ...(state ? { state } : {}), days: String(days) }),

    ragQuery: (query: string, lang = 'en', turbo = false) =>
      this.post('/api/v1/intel/rag', { query, lang, turbo }),

    getGraphNeighbors: (entityId: string, hops = 2) =>
      this.get('/api/v1/intel/graph/neighbors', { entity_id: entityId, hops: String(hops) }),

    predictRegion: (district: string, state: string, daysAhead = 30) =>
      this.get('/api/v1/intel/predict/region', { district, state, days_ahead: String(daysAhead) }),

    getAlerts: (severity?: string, region?: string, limit = 50) =>
      this.get('/api/v1/intel/alerts', {
        ...(severity ? { severity } : {}),
        ...(region ? { region } : {}),
        limit: String(limit)
      }),

    getTimeline: (region?: string, startDate?: string, endDate?: string) =>
      this.get('/api/v1/intel/timeline', {
        ...(region ? { region } : {}),
        ...(startDate ? { start_date: startDate } : {}),
        ...(endDate ? { end_date: endDate } : {}),
      }),

    runWhatIf: (scenario: Record<string, unknown>) =>
      this.post('/api/v1/intel/whatif', scenario),
  }

  // Governance endpoints
  governance = {
    getComplaints: (status?: string, priority?: number) =>
      this.get('/api/v1/governance/complaints', {
        ...(status ? { status } : {}),
        ...(priority ? { priority: String(priority) } : {})
      }),
    submitComplaint: (complaint: Record<string, unknown>) =>
      this.post('/api/v1/governance/complaints', complaint),
    updateComplaint: (id: string, update: Record<string, unknown>) =>
      this.put(`/api/v1/governance/complaints/${id}`, update),
    getSchemes: (state?: string) =>
      this.get('/api/v1/governance/schemes', { ...(state ? { state } : {}) }),
    getSentiment: (region?: string, topic?: string) =>
      this.get('/api/v1/governance/sentiment', {
        ...(region ? { region } : {}),
        ...(topic ? { topic } : {})
      }),
    getWorkers: (area?: string) =>
      this.get('/api/v1/governance/workers', { ...(area ? { area } : {}) }),
  }

  // Auth
  auth = {
    login: (email: string, password: string) =>
      this.post<{ access_token: string; refresh_token: string; user: unknown }>(
        '/api/v1/auth/login', { email, password }
      ),
    refresh: (refreshToken: string) =>
      this.post('/api/v1/auth/refresh', { refresh_token: refreshToken }),
  }

  // Quantum
  quantum = {
    analyze: (region: string, mode: 'kernel_svm' | 'grover', features: Record<string, number>) =>
      this.post('/api/v1/quantum/analyze', { region, mode, features }),
  }
}

export const api = new APIClient()
```

---

## 8. Real-time (Socket.IO)

### `lib/socket.ts`

```typescript
// lib/socket.ts
import { io, Socket } from 'socket.io-client'
import { useIntelligenceStore } from './store/intelligence'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8000'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(WS_URL, {
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    })

    socket.on('connect', () => {
      console.log('✅ BharatSangam AI: Socket.IO connected')
    })

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected — will reconnect')
    })

    // Real-time alert events
    socket.on('alert:new', (alert) => {
      useIntelligenceStore.getState().addAlert(alert)
    })

    // Graph update events
    socket.on('graph:update', (update) => {
      console.log('Graph updated:', update)
      // Optionally trigger graph re-fetch
    })

    // Sentiment update events
    socket.on('sentiment:update', (data) => {
      console.log('Sentiment update:', data)
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
```

**Use in components:**

```tsx
// In any component that needs real-time
import { useEffect } from 'react'
import { getSocket } from '@/lib/socket'

export function AlertFeed() {
  useEffect(() => {
    const socket = getSocket()
    // Socket events are registered in getSocket() singleton
    return () => {} // don't disconnect on unmount — keep singleton alive
  }, [])
  // ...
}
```

---

## 9. Key Component Implementations

### `components/intelligence/RAGChat.tsx`

```tsx
// components/intelligence/RAGChat.tsx
'use client'
import { useState, useRef, useEffect } from 'react'
import { useIntelligenceStore } from '@/lib/store/intelligence'
import { api } from '@/lib/api'
import { CitationBadge } from '@/components/shared/CitationBadge'

const SUGGESTED_QUERIES = [
  "Show infiltration patterns in Kupwara district, last 90 days",
  "What are the funding networks connected to recent J&K attacks?",
  "Predict threat probability for Rajouri district in next 30 days",
  "Which districts have highest social media chatter anomalies?",
  "Map cross-border communication patterns since January 2025",
]

export function RAGChat() {
  const [input, setInput] = useState('')
  const { ragMessages, ragLoading, turboMode, addRAGMessage, setRAGLoading, setTurboMode } =
    useIntelligenceStore()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [ragMessages])

  const handleSubmit = async () => {
    if (!input.trim() || ragLoading) return
    const query = input.trim()
    setInput('')

    // Add user message
    addRAGMessage({
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date().toISOString()
    })

    setRAGLoading(true)
    try {
      const response: any = await api.intel.ragQuery(query, 'en', turboMode)
      addRAGMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        citations: response.citations,
        confidence: response.confidence,
        agentTrace: response.agent_trace,
        timestamp: new Date().toISOString()
      })
    } catch (err) {
      addRAGMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Error contacting intelligence backend. Please retry.',
        timestamp: new Date().toISOString()
      })
    } finally {
      setRAGLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-slate-900">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {ragMessages.length === 0 && (
          <div className="space-y-3">
            <p className="text-slate-400 text-sm">Try a query:</p>
            {SUGGESTED_QUERIES.map((q, i) => (
              <button
                key={i}
                className="block text-left w-full text-sm text-saffron-400 hover:text-saffron-300
                           bg-slate-800 hover:bg-slate-700 rounded-lg p-3 transition-colors"
                onClick={() => setInput(q)}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {ragMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-100'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {/* Citations */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {msg.citations.map((c, i) => (
                    <CitationBadge key={i} sourceId={c.sourceId} />
                  ))}
                </div>
              )}

              {/* Confidence + Agent Trace */}
              {msg.confidence !== undefined && (
                <div className="mt-2 text-xs text-slate-400">
                  Confidence: {(msg.confidence * 100).toFixed(0)}%
                  {msg.agentTrace && (
                    <span className="ml-2">
                      Agents: {msg.agentTrace.join(' → ')}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {ragLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-lg p-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="border-t border-slate-700 p-4">
        <div className="flex items-center gap-3">
          {/* Turbo toggle */}
          <button
            onClick={() => setTurboMode(!turboMode)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              turboMode
                ? 'bg-violet-600 text-white'
                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
            }`}
          >
            ⚛ Quantum Turbo
          </button>

          <input
            className="flex-1 bg-slate-800 text-slate-100 rounded-lg px-4 py-2.5 text-sm
                       border border-slate-600 focus:outline-none focus:border-indigo-500"
            placeholder="Ask the knowledge graph... (e.g. 'Threat patterns in Kupwara, last 90 days')"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || ragLoading}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50
                       text-white rounded-lg text-sm font-medium transition-colors"
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  )
}
```

### `components/intelligence/AlertFeed.tsx`

```tsx
// components/intelligence/AlertFeed.tsx
'use client'
import { useEffect } from 'react'
import { useIntelligenceStore } from '@/lib/store/intelligence'
import { getSocket } from '@/lib/socket'
import { api } from '@/lib/api'

const SEVERITY_STYLES = {
  LOW: 'border-l-green-500 bg-green-950',
  MEDIUM: 'border-l-yellow-500 bg-yellow-950',
  HIGH: 'border-l-orange-500 bg-orange-950',
  CRITICAL: 'border-l-red-500 bg-red-950 animate-pulse',
}

export function AlertFeed({ limit = 20 }: { limit?: number }) {
  const { alerts, dismissAlert, addAlert } = useIntelligenceStore()

  useEffect(() => {
    // Load initial alerts
    api.intel.getAlerts(undefined, undefined, limit).then((data: any) => {
      data.alerts?.forEach((a: any) => addAlert(a))
    })
    // Subscribe to real-time updates
    getSocket()
  }, [])

  const activeAlerts = alerts.filter(a => !a.dismissed).slice(0, limit)

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-100">Live Alerts</h3>
        <span className="text-xs text-slate-400">{activeAlerts.length} active</span>
      </div>
      <div className="max-h-96 overflow-y-auto divide-y divide-slate-800">
        {activeAlerts.length === 0 ? (
          <p className="p-4 text-sm text-slate-500 text-center">No active alerts</p>
        ) : (
          activeAlerts.map(alert => (
            <div
              key={alert.id}
              className={`p-3 border-l-4 ${SEVERITY_STYLES[alert.severity]} transition-all`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold ${
                      alert.severity === 'CRITICAL' ? 'text-red-400' :
                      alert.severity === 'HIGH' ? 'text-orange-400' :
                      alert.severity === 'MEDIUM' ? 'text-yellow-400' : 'text-green-400'
                    }`}>
                      {alert.severity}
                    </span>
                    <span className="text-xs text-slate-400">{alert.region}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{alert.message}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Anomaly score: {alert.anomalyScore.toFixed(2)} ·{' '}
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="text-slate-600 hover:text-slate-400 text-xs shrink-0"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
```

### `components/shared/TierGuard.tsx`

```tsx
// components/shared/TierGuard.tsx
'use client'
import { useUserStore } from '@/lib/store/user'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface TierGuardProps {
  requiredTier: 1 | 2 | 3 | 4
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function TierGuard({ requiredTier, children, fallback }: TierGuardProps) {
  const { user, isAuthenticated } = useUserStore()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated])

  if (!isAuthenticated || !user) return null
  if (user.tier < requiredTier) {
    return fallback ? <>{fallback}</> : (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-slate-400 text-sm">
            This feature requires Tier {requiredTier} access.
          </p>
          <p className="text-slate-500 text-xs mt-1">
            Your current tier: {user.tier}
          </p>
        </div>
      </div>
    )
  }
  return <>{children}</>
}
```

### `components/shared/CitationBadge.tsx`

```tsx
// components/shared/CitationBadge.tsx
import * as Tooltip from '@radix-ui/react-tooltip'

interface Props {
  sourceId: string
  text?: string
}

export function CitationBadge({ sourceId, text }: Props) {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs
                           bg-indigo-900 text-indigo-300 cursor-help border border-indigo-700
                           hover:bg-indigo-800 transition-colors">
            [{sourceId}]
          </span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className="bg-slate-800 text-slate-200 text-xs rounded-lg p-2 max-w-xs
                       border border-slate-600 shadow-xl z-50"
            sideOffset={4}
          >
            <p className="font-mono text-indigo-400 mb-1">{sourceId}</p>
            {text && <p>{text}</p>}
            <Tooltip.Arrow className="fill-slate-800" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
```

---

## 10. Running Locally

```bash
cd frontend

# Install dependencies
npm install

# Start development server (hot reload)
npm run dev
# → http://localhost:3000

# Build for production
npm run build

# Start production server
npm start
```

---

## 11. Running with Docker

**`Dockerfile`:**

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
# Build
docker build -t bharatsangam-frontend:latest .

# Run standalone
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:8000 \
  bharatsangam-frontend:latest
```

---

## 12. Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |
| `NEXT_PUBLIC_WS_URL` | Yes | Socket.IO server URL |
| `NEXT_PUBLIC_MAP_STYLE` | No | MapLibre style JSON URL |
| `NEXT_PUBLIC_APP_NAME` | No | App display name |
| `NEXT_PUBLIC_APP_ENV` | No | `development` / `production` |

---

## `next.config.ts`

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
```

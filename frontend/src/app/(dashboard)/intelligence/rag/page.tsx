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
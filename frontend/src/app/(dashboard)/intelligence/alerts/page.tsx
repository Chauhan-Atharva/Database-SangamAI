// src/app/(dashboard)/intelligence/alerts/page.tsx
'use client'
import { AlertFeed } from '@/components/intelligence/AlertFeed'
import { TierGuard } from '@/components/shared/TierGuard'

export default function AlertsPage() {
  return (
    <TierGuard requiredTier={2}>
      <div className="p-6 h-[calc(100vh-64px)] flex flex-col space-y-6 bg-slate-950">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Intelligence Alerts</h1>
          <p className="text-slate-400 text-sm">Comprehensive feed of real-time anomalies and threat detections.</p>
        </div>

        <div className="flex-1 min-h-0 bg-slate-900/50 rounded-2xl border border-slate-800 p-6">
          <AlertFeed limit={50} />
        </div>
      </div>
    </TierGuard>
  )
}

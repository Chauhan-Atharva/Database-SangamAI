// src/components/intelligence/AlertFeed.tsx
'use client'
import { useEffect } from 'react'
import { useIntelligenceStore, Alert } from '@/lib/store/intelligence'
import { getSocket } from '@/lib/socket'
import { api } from '@/lib/api'

const SEVERITY_STYLES: Record<string, string> = {
  LOW: 'border-l-green-500 bg-green-950/20',
  MEDIUM: 'border-l-yellow-500 bg-yellow-950/20',
  HIGH: 'border-l-orange-500 bg-orange-950/20',
  CRITICAL: 'border-l-red-500 bg-red-950/40 animate-pulse',
}

export function AlertFeed({ limit = 20 }: { limit?: number }) {
  const { alerts, dismissAlert, addAlert } = useIntelligenceStore()

  useEffect(() => {
    // Load initial alerts
    api.intel.getAlerts(undefined, undefined, limit).then((data: unknown) => {
      const alerts = data as Alert[]
      alerts?.forEach((a: Alert) => addAlert(a))
    }).catch(err => console.error("Failed to fetch alerts", err))
    
    // Subscribe to real-time updates
    getSocket()
  }, [limit, addAlert])

  const activeAlerts = alerts.filter(a => !a.dismissed).slice(0, limit)

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden shadow-2xl">
      <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between bg-slate-900/50 backdrop-blur-md">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest">Live Intelligence Alerts</h3>
        <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-600/20 text-indigo-400 rounded-full">
          {activeAlerts.length} Active
        </span>
      </div>
      <div className="max-h-96 overflow-y-auto divide-y divide-slate-800 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {activeAlerts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500 italic">No active threats detected in monitored regions.</p>
          </div>
        ) : (
          activeAlerts.map(alert => (
            <div
              key={alert.id}
              className={`p-4 border-l-4 ${SEVERITY_STYLES[alert.severity] || 'border-l-slate-500'} transition-all hover:bg-slate-800/40 cursor-default group`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-black uppercase tracking-tighter ${
                      alert.severity === 'CRITICAL' ? 'text-red-400' :
                      alert.severity === 'HIGH' ? 'text-orange-400' :
                      alert.severity === 'MEDIUM' ? 'text-yellow-400' : 'text-green-400'
                    }`}>
                      {alert.severity}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{alert.region}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">{alert.message}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-[10px] text-slate-500 font-mono">
                      Score: {alert.anomalyScore.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="text-slate-600 hover:text-red-400 transition-colors p-1"
                >
                  <span className="text-xs font-bold font-sans">✕</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

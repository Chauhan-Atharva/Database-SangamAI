'use client'

import { useEffect, useState } from 'react'
import { useGovtCRMStore } from '@/lib/store/govtcrm'
import { govtCRMApi } from '@/lib/govtcrm-api'
import { AlertCircle, TrendingUp, MapPin, Activity, Loader2 } from 'lucide-react'

interface Alert {
  id: string
  severity: string
  region: string
  message: string
  anomalyScore: number
  timestamp: string
}

interface Heatmap {
  hexagons: Array<{
    h3Index: string
    threatScore: number
    incidentCount30d: number
    confidence: number
    region: string
  }>
}

export default function DashboardPage() {
  const { token, user } = useGovtCRMStore()
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [heatmap, setHeatmap] = useState<Heatmap | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchIntelligence = async () => {
      if (!token) return

      try {
        setIsLoading(true)
        const [alertsData, heatmapData] = await Promise.all([
          govtCRMApi.getAlerts(token),
          govtCRMApi.getHeatmap(token),
        ])

        setAlerts(alertsData)
        setHeatmap(heatmapData)
      } catch (err: any) {
        setError(err.message || 'Failed to load intelligence data')
        console.error('Intelligence fetch error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchIntelligence()
  }, [token])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-orange-400" />
          <p className="text-slate-400">Loading intelligence data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">India News Ontology Graph</h1>
        <p className="text-slate-400">Unified knowledge graph of Indian news entities, events, topics and their relationships.</p>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-medium">Error loading data</p>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Recent Alerts Section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="w-5 h-5 text-orange-400" />
          <h2 className="text-xl font-bold">Recent Alerts</h2>
          <span className="ml-auto text-sm text-slate-400">{alerts.length} alerts</span>
        </div>

        <div className="space-y-3">
          {alerts.length > 0 ? (
            alerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border ${
                  alert.severity === 'high'
                    ? 'bg-red-500/10 border-red-500/20'
                    : alert.severity === 'medium'
                    ? 'bg-yellow-500/10 border-yellow-500/20'
                    : 'bg-blue-500/10 border-blue-500/20'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{alert.message}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {alert.region} • {new Date(alert.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold ${
                      alert.severity === 'high'
                        ? 'text-red-400'
                        : alert.severity === 'medium'
                        ? 'text-yellow-400'
                        : 'text-blue-400'
                    }`}>
                      {(alert.anomalyScore * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-1.5">
                  <div
                    className={`h-full rounded-full ${
                      alert.severity === 'high'
                        ? 'bg-red-500'
                        : alert.severity === 'medium'
                        ? 'bg-yellow-500'
                        : 'bg-blue-500'
                    }`}
                    style={{ width: `${alert.anomalyScore * 100}%` }}
                  ></div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-center py-6">No alerts at this time</p>
          )}
        </div>
      </div>

      {/* Threat Heatmap Section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-orange-400" />
          <h2 className="text-xl font-bold">Regional Threat Heatmap</h2>
          <span className="ml-auto text-sm text-slate-400">{heatmap?.hexagons.length || 0} regions</span>
        </div>

        <div className="space-y-3">
          {heatmap?.hexagons && heatmap.hexagons.length > 0 ? (
            heatmap.hexagons.map((hex) => (
              <div key={hex.h3Index} className="p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-white">{hex.region}</h3>
                  <span className="text-xs text-slate-400">
                    {hex.incidentCount30d} incidents (30d)
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="w-full bg-slate-600 rounded-full h-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
                        style={{ width: `${hex.threatScore * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-orange-400">
                    {(hex.threatScore * 100).toFixed(0)}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {(hex.confidence * 100).toFixed(0)}% conf.
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-center py-6">No heatmap data available</p>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <p className="text-slate-400 text-sm">Active Monitoring</p>
          </div>
          <p className="text-2xl font-bold text-white">24/7</p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-orange-400" />
            <p className="text-slate-400 text-sm">Total Entities</p>
          </div>
          <p className="text-2xl font-bold text-white">15,000+</p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-5 h-5 text-green-400" />
            <p className="text-slate-400 text-sm">Coverage</p>
          </div>
          <p className="text-2xl font-bold text-white">All India</p>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="font-bold mb-4">Next: Explore Dashboard</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="/govt-crm/dashboard/complaints"
            className="p-4 bg-slate-700/50 hover:bg-slate-700 rounded-lg border border-slate-600 transition-colors"
          >
            <h4 className="font-semibold text-white mb-1">Complaints</h4>
            <p className="text-sm text-slate-400">Manage citizen complaints and resolutions</p>
          </a>
          <a
            href="/govt-crm/dashboard/schemes"
            className="p-4 bg-slate-700/50 hover:bg-slate-700 rounded-lg border border-slate-600 transition-colors"
          >
            <h4 className="font-semibold text-white mb-1">Schemes</h4>
            <p className="text-sm text-slate-400">Administer government schemes and programs</p>
          </a>
        </div>
      </div>
    </div>
  )
}

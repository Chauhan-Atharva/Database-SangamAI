'use client'

import { useGovtCRMStore } from '@/lib/store/govtcrm'
import { govtCRMApi } from '@/lib/govtcrm-api'
import { useEffect, useState } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'

export default function SchemesPage() {
  const { token } = useGovtCRMStore()
  const [schemes, setSchemes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSchemes = async () => {
      if (!token) return
      try {
        const data = await govtCRMApi.getSchemes(token)
        setSchemes(data.schemes || [])
      } catch (err: any) {
        setError('Failed to load schemes')
      } finally {
        setIsLoading(false)
      }
    }
    fetchSchemes()
  }, [token])

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Government Schemes</h1>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {!isLoading && schemes.length === 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
          <p className="text-slate-400">No schemes available</p>
        </div>
      )}

      {!isLoading && schemes.length > 0 && (
        <div className="grid gap-4">
          {schemes.map((scheme: any, idx: number) => (
            <div key={idx} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-orange-500/50 transition-colors cursor-pointer">
              <h3 className="text-lg font-bold text-white mb-2">{scheme.name || `Scheme ${idx + 1}`}</h3>
              <p className="text-slate-400 text-sm">{scheme.description || 'No description'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

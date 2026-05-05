'use client'

import { useGovtCRMStore } from '@/lib/store/govtcrm'
import { govtCRMApi } from '@/lib/govtcrm-api'
import { useEffect, useState } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'

export default function ComplaintsPage() {
  const { token } = useGovtCRMStore()
  const [complaints, setComplaints] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchComplaints = async () => {
      if (!token) return
      try {
        const data = await govtCRMApi.getComplaints(token)
        setComplaints(data.complaints || [])
      } catch (err: any) {
        setError('Failed to load complaints')
      } finally {
        setIsLoading(false)
      }
    }
    fetchComplaints()
  }, [token])

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Complaints Management</h1>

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

      {!isLoading && complaints.length === 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
          <p className="text-slate-400 mb-4">No complaints recorded</p>
          <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg font-medium transition-colors">
            + Add New Complaint
          </button>
        </div>
      )}

      {!isLoading && complaints.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">Registered Complaints</h2>
          <div className="space-y-2">
            {complaints.map((complaint: any, idx: number) => (
              <div key={idx} className="p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                {JSON.stringify(complaint)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

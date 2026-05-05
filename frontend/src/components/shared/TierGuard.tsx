// src/components/shared/TierGuard.tsx
'use client'
import { useUserStore } from '@/lib/store/user'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { ShieldAlertIcon } from 'lucide-react'

interface TierGuardProps {
  requiredTier: 1 | 2 | 3 | 4
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function TierGuard({ requiredTier, children, fallback }: TierGuardProps) {
  const { user, isAuthenticated } = useUserStore()
  const router = useRouter()

  useEffect(() => {
    // In a real app, you'd check auth here
    // For now, we'll just log if not authenticated to avoid redirection loops in dev
    if (!isAuthenticated) {
      console.warn("BharatSangam AI: User not authenticated. Accessing as guest.")
    }
  }, [isAuthenticated, router])

  // Mocking auth for development if needed, or stick to the strict check
  // if (!isAuthenticated || !user) return null;
  
  if (user && user.tier < requiredTier) {
    return fallback ? <>{fallback}</> : (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center space-y-4 bg-slate-900/50 rounded-2xl border border-dashed border-slate-700">
        <ShieldAlertIcon className="w-16 h-16 text-red-500/50" />
        <h2 className="text-xl font-bold text-slate-100">Access Restricted</h2>
        <p className="text-slate-400 max-w-md">
          This module requires Tier {requiredTier} clearance. 
          Your current clearance: {user?.tier || 'None'}.
        </p>
        <button 
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium"
          onClick={() => window.location.href = '/login'}
        >
          Request Clearance
        </button>
      </div>
    )
  }
  
  return <>{children}</>
}

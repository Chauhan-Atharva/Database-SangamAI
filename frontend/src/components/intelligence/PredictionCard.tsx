// src/components/intelligence/PredictionCard.tsx
'use client'
import React from 'react'
import { TrendingUpIcon, ShieldCheckIcon, AlertTriangleIcon } from 'lucide-react'
import { clsx } from 'clsx'

interface PredictionCardProps {
  district: string
  state: string
  riskScore?: number // 0-100
}

export function PredictionCard({ district, state, riskScore = Math.floor(Math.random() * 60) + 20 }: PredictionCardProps) {
  const isHighRisk = riskScore > 60

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center space-x-4 shadow-lg hover:border-slate-600 transition-all">
      <div className={clsx(
        "p-3 rounded-lg",
        isHighRisk ? "bg-red-500/10 text-red-400" : "bg-green-500/10 text-green-400"
      )}>
        {isHighRisk ? <AlertTriangleIcon className="w-6 h-6" /> : <ShieldCheckIcon className="w-6 h-6" />}
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-bold text-slate-100">{district}</h4>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-tight">{state}</p>
          </div>
          <div className="text-right">
            <span className={clsx(
              "text-lg font-mono font-bold",
              isHighRisk ? "text-red-400" : "text-green-400"
            )}>
              {riskScore}%
            </span>
            <p className="text-[10px] text-slate-500">Risk Prob.</p>
          </div>
        </div>
        <div className="mt-3 w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <div 
            className={clsx(
              "h-full rounded-full transition-all duration-1000",
              isHighRisk ? "bg-red-500" : "bg-green-500"
            )}
            style={{ width: `${riskScore}%` }}
          />
        </div>
        <div className="mt-2 flex items-center text-[10px] text-slate-400 font-medium">
          <TrendingUpIcon className="w-3 h-3 mr-1 text-slate-500" />
          <span>Trending {isHighRisk ? 'Up' : 'Stable'}</span>
        </div>
      </div>
    </div>
  )
}

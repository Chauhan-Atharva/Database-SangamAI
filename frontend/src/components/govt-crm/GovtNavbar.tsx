'use client'

import { useState } from 'react'
import { Search, Bell, Settings, Signal } from 'lucide-react'
import { useGovtCRMStore } from '@/lib/store/govtcrm'

export function GovtNavbar() {
  const [searchQuery, setSearchQuery] = useState('')
  const { user } = useGovtCRMStore()
  const [unreadNotifications] = useState(3)

  return (
    <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between fixed top-0 right-0 left-0 md:left-64 z-30">
      {/* Search Bar */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search entities, topics, events, locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-sm"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 ml-6">
        {/* Live Feed Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg">
          <Signal className="w-4 h-4 text-green-400 animate-pulse" />
          <span className="text-xs text-green-400 font-medium">Live Feed</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-slate-700 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-slate-400" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">
              {unreadNotifications}
            </span>
          )}
        </button>

        {/* Settings */}
        <button className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
          <Settings className="w-5 h-5 text-slate-400" />
        </button>

        {/* User Avatar */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">{user?.name || 'Admin'}</p>
            <p className="text-xs text-slate-400">{user?.email || 'admin@bharatsangam.ai'}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

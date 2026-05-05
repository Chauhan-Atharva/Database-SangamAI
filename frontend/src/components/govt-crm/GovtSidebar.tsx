'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  LayoutDashboard,
  Network,
  BarChart3,
  TrendingUp,
  MapPin,
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  X
} from 'lucide-react'
import { useGovtCRMStore } from '@/lib/store/govtcrm'
import { useRouter } from 'next/navigation'

export function GovtSidebar() {
  const [isOpen, setIsOpen] = useState(true)
  const [expandedSection, setExpandedSection] = useState('overview')
  const { logout, user } = useGovtCRMStore()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/govt-crm/login')
  }

  const sections = [
    {
      id: 'overview',
      name: 'Overview',
      icon: <LayoutDashboard className="w-5 h-5" />,
      items: [
        { name: 'Dashboard', href: '/govt-crm/dashboard' }
      ]
    },
    {
      id: 'ontology',
      name: 'Ontology',
      icon: <Network className="w-5 h-5" />,
      items: [
        { name: 'Knowledge Graph', href: '/govt-crm/dashboard/graph' },
        { name: 'Entities', href: '/govt-crm/dashboard/entities' },
        { name: 'Relations', href: '/govt-crm/dashboard/relations' },
        { name: 'Topics', href: '/govt-crm/dashboard/topics' }
      ]
    },
    {
      id: 'analyze',
      name: 'Analyze',
      icon: <BarChart3 className="w-5 h-5" />,
      items: [
        { name: 'Trends', href: '/govt-crm/dashboard/trends' },
        { name: 'Sentiment', href: '/govt-crm/dashboard/sentiment' },
        { name: 'Regions', href: '/govt-crm/dashboard/regions' },
        { name: 'Timeline', href: '/govt-crm/dashboard/timeline' }
      ]
    },
    {
      id: 'governance',
      name: 'Governance',
      icon: <TrendingUp className="w-5 h-5" />,
      items: [
        { name: 'Complaints', href: '/govt-crm/dashboard/complaints' },
        { name: 'Schemes', href: '/govt-crm/dashboard/schemes' },
        { name: 'Policies', href: '/govt-crm/dashboard/policies' }
      ]
    },
    {
      id: 'geography',
      name: 'Geography',
      icon: <MapPin className="w-5 h-5" />,
      items: [
        { name: 'Regional Analytics', href: '/govt-crm/dashboard/geography' },
        { name: 'State Reports', href: '/govt-crm/dashboard/states' }
      ]
    }
  ]

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-slate-700 rounded-lg"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <aside className={`${
        isOpen ? 'w-64' : 'w-20'
      } bg-slate-900 border-r border-slate-700 transition-all duration-300 overflow-y-auto h-screen flex flex-col fixed left-0 top-0 z-40`}>
        {/* Header */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded flex items-center justify-center text-white font-bold">
              ಭ
            </div>
            {isOpen && <span className="font-bold text-white">SangamAI</span>}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {sections.map((section) => (
            <div key={section.id}>
              <button
                onClick={() => setExpandedSection(expandedSection === section.id ? '' : section.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors ${
                  expandedSection === section.id ? 'text-orange-400' : 'text-slate-400'
                }`}
              >
                {section.icon}
                {isOpen && (
                  <>
                    <span className="flex-1 text-left">{section.name}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === section.id ? 'rotate-180' : ''}`} />
                  </>
                )}
              </button>

              {isOpen && expandedSection === section.id && (
                <div className="ml-3 mt-1 space-y-1 border-l border-slate-700 pl-3">
                  {section.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-3 py-2 text-sm text-slate-400 hover:text-orange-400 hover:bg-slate-800 rounded transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-4 border-t border-slate-700 space-y-3">
          {isOpen && (
            <div className="p-3 bg-slate-800 rounded-lg">
              <p className="text-xs text-slate-400">Logged in as</p>
              <p className="text-sm font-semibold text-white truncate">{user?.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {isOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Content offset */}
      <div className={`${isOpen ? 'md:ml-64' : 'md:ml-20'} transition-all duration-300`}>
        {/* This is handled by the main layout */}
      </div>
    </>
  )
}

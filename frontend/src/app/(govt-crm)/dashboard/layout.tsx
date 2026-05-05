'use client'

import { GovtSidebar } from '@/components/govt-crm/GovtSidebar'
import { GovtNavbar } from '@/components/govt-crm/GovtNavbar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-slate-900 text-white min-h-screen">
      <GovtSidebar />
      <GovtNavbar />
      <main className="md:ml-64 mt-20 p-6">
        {children}
      </main>
    </div>
  )
}

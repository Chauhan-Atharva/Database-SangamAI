'use client'

import { useGovtCRMStore } from '@/lib/store/govtcrm'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

export default function GovtCRMLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated } = useGovtCRMStore()

  useEffect(() => {
    // Allow access to intro and login pages without authentication
    const publicPages = ['/govt-crm/intro', '/govt-crm/login']
    const isPublicPage = publicPages.some((page) => pathname.startsWith(page))

    if (!isAuthenticated && !isPublicPage) {
      router.push('/govt-crm/login')
    }
  }, [isAuthenticated, pathname, router])

  return <>{children}</>
}

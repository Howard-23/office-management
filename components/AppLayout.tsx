'use client'

import { useSession } from 'next-auth/react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { Loader2 } from 'lucide-react'

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const router = useRouter()

  const isAuthPage = pathname === '/login' || pathname === '/signup'

  useEffect(() => {
    if (status === 'unauthenticated' && !isAuthPage) {
      router.push('/login')
    }
  }, [status, isAuthPage, router])

  if (status === 'loading' && !isAuthPage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Auth pages - no layout
  if (isAuthPage) {
    return <>{children}</>
  }

  // Authenticated pages - with layout
  if (session) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <div className="lg:pl-64">
          <Header />
          <main className="p-4 lg:p-8">{children}</main>
        </div>
      </div>
    )
  }

  return null
}

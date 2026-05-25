'use client'

import { ReactNode } from 'react'

import Sidebar from '@/components/Admin/Sidebar'
import Header from '@/components/Admin/Header'
import AuthGuard from '@/components/Admin/AuthGuard'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
        {/* Desktop Sidebar */}
        <Sidebar />

        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header */}
          <Header />

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:py-10 lg:pl-10 lg:pr-14">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}

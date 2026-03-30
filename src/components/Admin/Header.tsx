'use client'

import { Bell, Search, User } from 'lucide-react'
import { useAuthContext } from '@/context/auth'
import { useState } from 'react'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'

export default function Header() {
  const { user } = useAuthContext()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md">
      {/* Search bar */}
      <div className="hidden w-72 lg:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-10 pr-4 text-sm focus:border-brand-mint focus:outline-none focus:ring-1 focus:ring-brand-mint"
            placeholder="Tìm kiếm..."
            type="text"
          />
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4">
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2.5 top-2.5 flex h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="h-8 w-px bg-slate-200 mx-1" />

        <div className="flex items-center gap-3 relative">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-900">
              {user?.name || 'Admin User'}
            </p>
            <p className="text-xs text-slate-500 capitalize">
              {user?.role || 'Administrator'}
            </p>
          </div>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-600"
            onClick={() => setIsOpen(!isOpen)}
          >
            {user?.avatar_url ? (
              <img
                alt="Avatar"
                className="h-full w-full rounded-full object-cover"
                src={user.avatar_url}
              />
            ) : (
              <User className="h-5 w-5" />
            )}
          </button>
          {isOpen && (
            <div className="absolute right-0 top-12 w-48 bg-white border border-gray-100 shadow-lg rounded-md py-2 z-50 flex flex-col">
              <Link
                className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
                href={ROUTES.ACCOUNT}
              >
                My Account
              </Link>

              <Link
                className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
                href={ROUTES.SETTINGS}
              >
                Settings
              </Link>

              <Link
                className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
                href={ROUTES.HOME}
              >
                Anhà
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
//

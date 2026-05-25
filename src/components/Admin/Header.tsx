'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, LogOut, Menu, Search, User, X } from 'lucide-react' // Import thêm icon LogOut
import { useAuthContext } from '@/context/auth'
import { ROUTES } from '@/constants/routes'

const adminMobileLinks = [
  { href: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard' },
  { href: ROUTES.ADMIN_PRODUCTS, label: 'Products' },
  { href: ROUTES.ADMIN_ORDERS, label: 'Orders' },
  { href: ROUTES.ADMIN_HOME_LAYOUT, label: 'Home layout' },
  { href: ROUTES.ADMIN_RESELL_REQUESTS, label: 'Resell' },
  { href: ROUTES.ADMIN_SERVER_HEALTH, label: 'Server health' },
]

export default function Header() {
  const { user, logout } = useAuthContext()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    setIsOpen(false)
    router.replace(ROUTES.LOGIN)
  }

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6">
        <button
          aria-label={isMobileNavOpen ? 'Close admin menu' : 'Open admin menu'}
          className="flex h-10 w-10 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-100 lg:hidden"
          type="button"
          onClick={() => setIsMobileNavOpen((current) => !current)}
        >
          {isMobileNavOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>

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

        <div className="flex items-center gap-3 sm:gap-4">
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
              className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-200" // Thêm hiệu ứng hover cho avatar button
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
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-100 shadow-xl rounded-xl py-3 z-50 flex flex-col overflow-hidden">
                {/* User Info section in dropdown (for mobile if needed, but keeping it for context) */}
                <div className="px-4 pb-3 mb-2 border-b border-slate-100 sm:hidden">
                  <p className="text-sm font-semibold text-slate-900">
                    {user?.name || 'Admin User'}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">
                    {user?.role || 'Administrator'}
                  </p>
                </div>
                <Link
                  className="px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-mint transition-colors flex items-center gap-2"
                  href={ROUTES.ACCOUNT}
                  onClick={() => setIsOpen(false)}
                >
                  <User className="h-4 w-4" /> {/* Thêm icon cho thống nhất */}
                  My Account
                </Link>
                <Link
                  className="px-5 py-2.5 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors flex items-center gap-2"
                  href={ROUTES.HOME}
                  onClick={() => setIsOpen(false)}
                >
                  {/* Giả sử "Anhà" là tên thương hiệu, không cần icon */}
                  <span className="w-4" /> {/* Spacer */}
                  Anhà
                </Link>
                <div className="border-t border-slate-100 my-2" />{' '}
                {/* Divider before logout */}
                <button
                  className="px-5 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 w-full text-left" // Thay đổi style: màu đỏ, hover đỏ nhẹ, thêm icon, căn trái
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" /> {/* Thêm icon LogOut */}
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isMobileNavOpen && (
        <nav className="grid gap-1 border-t border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-700 lg:hidden">
          {adminMobileLinks.map((item) => (
            <Link
              key={item.href}
              className="rounded-md px-3 py-3 transition hover:bg-slate-50 hover:text-brand-mint"
              href={item.href}
              onClick={() => setIsMobileNavOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

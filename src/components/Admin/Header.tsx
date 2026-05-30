'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, House, LogOut, Menu, Search, User, X } from 'lucide-react'
import { Spinner } from '@/components/Loader'
import { useAuthContext } from '@/context/auth'
import { ROUTES } from '@/constants/routes'
import client from '@/services/request/client'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

type AdminNotification = {
  count: number
  href: string
  id: string
  message: string
  severity: 'info' | 'warning' | 'danger'
  title: string
}

type AdminNotificationResponse = {
  checked_at: string
  count: number
  items: AdminNotification[]
}

const adminMobileLinks = [
  { href: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard' },
  { href: ROUTES.ADMIN_PRODUCTS, label: 'Products' },
  { href: ROUTES.ADMIN_ORDERS, label: 'Orders' },
  { href: ROUTES.ADMIN_HOME_LAYOUT, label: 'Home layout' },
  { href: ROUTES.ADMIN_RESELL_REQUESTS, label: 'Resell' },
  { href: ROUTES.ADMIN_SERVER_HEALTH, label: 'Server health' },
  { href: ROUTES.ADMIN_PROFILE, label: 'Hồ sơ admin' },
]

export default function Header() {
  const { user, logout } = useAuthContext()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false)
  const [notificationError, setNotificationError] = useState('')
  const [notifications, setNotifications] = useState<AdminNotification[]>([])
  const [notificationCount, setNotificationCount] = useState(0)

  const loadNotifications = useCallback(async () => {
    setIsLoadingNotifications(true)
    setNotificationError('')

    const [data, error] = await client.get('/server-health/notifications')

    setIsLoadingNotifications(false)

    if (error) {
      setNotifications([])
      setNotificationCount(0)
      setNotificationError('Không tải được thông báo.')
      return
    }

    const payload = data as AdminNotificationResponse
    setNotifications(Array.isArray(payload?.items) ? payload.items : [])
    setNotificationCount(Number(payload?.count || 0))
  }, [])

  useEffect(() => {
    loadNotifications()
    const timer = window.setInterval(loadNotifications, 60_000)

    return () => window.clearInterval(timer)
  }, [loadNotifications])

  const handleLogout = async () => {
    await logout()
    setIsOpen(false)
    router.replace(ROUTES.LOGIN)
  }

  const handleNotificationToggle = () => {
    setIsNotificationOpen((current) => !current)
    setIsOpen(false)

    if (!isNotificationOpen) {
      loadNotifications()
    }
  }

  const getSeverityStyle = (severity: AdminNotification['severity']) => {
    if (severity === 'danger') return 'bg-red-500'
    if (severity === 'warning') return 'bg-amber-500'
    return 'bg-brand-mint'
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
          <div className="relative">
            <button
              aria-label="Thông báo admin"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100"
              type="button"
              onClick={handleNotificationToggle}
            >
              <Bell className="h-5 w-5" />
              {notificationCount > 0 && (
                <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold leading-none text-white">
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </button>

            {isNotificationOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Thông báo admin
                    </p>
                    <p className="text-xs text-slate-500">
                      Việc cần xử lý trong hệ thống
                    </p>
                  </div>
                  <button
                    className="text-xs font-bold text-brand-mint hover:text-brand-dark"
                    type="button"
                    onClick={loadNotifications}
                  >
                    Làm mới
                  </button>
                </div>

                <div className="max-h-96 overflow-y-auto p-2">
                  {isLoadingNotifications && (
                    <div className="flex justify-center px-3 py-6">
                      <Spinner size="sm" />
                    </div>
                  )}

                  {!isLoadingNotifications && notificationError && (
                    <p className="rounded-lg bg-red-50 px-3 py-3 text-sm text-red-600">
                      {notificationError}
                    </p>
                  )}

                  {!isLoadingNotifications &&
                    !notificationError &&
                    notifications.length === 0 && (
                      <p className="px-3 py-4 text-sm text-slate-500">
                        Hiện chưa có việc cần xử lý.
                      </p>
                    )}

                  {!isLoadingNotifications &&
                    !notificationError &&
                    notifications.map((item) => (
                      <Link
                        key={item.id}
                        className="flex gap-3 rounded-lg px-3 py-3 transition hover:bg-slate-50"
                        href={item.href}
                        onClick={() => setIsNotificationOpen(false)}
                      >
                        <span
                          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${getSeverityStyle(
                            item.severity,
                          )}`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-slate-900">
                            {item.title}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-xs leading-5 text-slate-500">
                            {item.message}
                          </span>
                        </span>
                        <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-bold text-slate-600">
                          {item.count}
                        </span>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="mx-1 h-8 w-px bg-slate-200" />

          <div className="relative flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {user?.name || 'Admin User'}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role || 'Administrator'}
              </p>
            </div>
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-200"
              type="button"
              onClick={() => {
                setIsOpen(!isOpen)
                setIsNotificationOpen(false)
              }}
            >
              {user?.avatar_url ? (
                <img
                  alt="Avatar"
                  className="h-full w-full rounded-full object-cover"
                  src={optimizeCloudinaryUrl(user.avatar_url)}
                />
              ) : (
                <User className="h-5 w-5" />
              )}
            </button>
            {isOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 flex w-56 flex-col overflow-hidden rounded-xl border border-slate-100 bg-white py-3 shadow-xl">
                <div className="mb-2 border-b border-slate-100 px-4 pb-3 sm:hidden">
                  <p className="text-sm font-semibold text-slate-900">
                    {user?.name || 'Admin User'}
                  </p>
                  <p className="text-xs capitalize text-slate-500">
                    {user?.role || 'Administrator'}
                  </p>
                </div>
                <Link
                  className="flex items-center gap-2 px-5 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-brand-mint"
                  href={ROUTES.ADMIN_PROFILE}
                  onClick={() => setIsOpen(false)}
                >
                  <User className="h-4 w-4" />
                  Hồ sơ admin
                </Link>
                <Link
                  className="flex items-center gap-2 px-5 py-2.5 text-sm text-brand-dark transition-colors hover:bg-brand-beige hover:text-brand-mint"
                  href={ROUTES.HOME}
                  onClick={() => setIsOpen(false)}
                >
                  <House className="h-4 w-4" />
                  Anhà
                </Link>
                <div className="my-2 border-t border-slate-100" />
                <button
                  className="flex w-full items-center gap-2 px-5 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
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

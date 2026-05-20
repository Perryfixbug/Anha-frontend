'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Store,
  User,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthContext } from '@/context/auth'
import { ROUTES } from '@/constants/routes'

export default function Header() {
  const router = useRouter()
  const { logout, user } = useAuthContext()
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  const handleLogout = async () => {
    try {
      setIsProfileOpen(false)
      await logout()
      toast.success('Đăng xuất thành công')
      router.replace(ROUTES.LOGIN)
    } catch {
      toast.error('Có lỗi xảy ra khi đăng xuất')
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md">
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

      <div className="flex items-center gap-4">
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2.5 top-2.5 flex h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="h-8 w-px bg-slate-200 mx-1" />

        <div className="relative">
          <button
            className="flex items-center gap-3 rounded-full px-1.5 py-1 transition-colors hover:bg-slate-100"
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {user?.name || 'Quản trị viên'}
              </p>
              <p className="text-xs text-slate-500 capitalize">
                {user?.role || 'admin'}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-600 overflow-hidden">
              {user?.avatar_url ? (
                <img
                  alt="Ảnh đại diện"
                  className="h-full w-full object-cover"
                  src={user.avatar_url}
                />
              ) : (
                <User className="h-5 w-5" />
              )}
            </div>
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-bold text-slate-900">
                  {user?.name || 'Quản trị viên'}
                </p>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <span className="mt-2 inline-flex rounded-full bg-brand-mint/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-brand-mint">
                  {user?.role || 'admin'}
                </span>
              </div>

              <div className="py-2">
                <Link
                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  href={ROUTES.ADMIN_DASHBOARD}
                  onClick={() => setIsProfileOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4 text-slate-400" />
                  Bảng điều khiển admin
                </Link>
                <Link
                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  href={ROUTES.ACCOUNT}
                  onClick={() => setIsProfileOpen(false)}
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  Tài khoản quản trị
                </Link>
                <Link
                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  href={ROUTES.HOME}
                  onClick={() => setIsProfileOpen(false)}
                >
                  <Store className="h-4 w-4 text-slate-400" />
                  Xem cửa hàng
                </Link>
              </div>

              <div className="border-t border-slate-100 p-2">
                <button
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-500 hover:bg-red-50"
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

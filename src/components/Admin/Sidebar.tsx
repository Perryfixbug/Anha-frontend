'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Package2,
  Boxes,
  Images,
  Mail,
  Newspaper,
  TicketPercent,
  LayoutTemplate,
  ShoppingBag,
  Truck,
  Activity,
  RefreshCcw,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import classNames from 'classnames'
import toast from 'react-hot-toast'

import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'

const MENU_ITEMS = [
  {
    label: 'Tổng quan',
    href: ROUTES.ADMIN_DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: 'Trang chủ',
    href: ROUTES.ADMIN_HOME_LAYOUT,
    icon: LayoutTemplate,
  },
  {
    label: 'Sản phẩm',
    href: ROUTES.ADMIN_PRODUCTS,
    icon: Package2,
  },
  {
    label: 'Bộ phòng',
    href: ROUTES.ADMIN_ROOMS,
    icon: Boxes,
  },
  {
    label: 'Bài viết',
    href: ROUTES.ADMIN_ARTICLES,
    icon: Newspaper,
  },
  {
    label: 'Banner',
    href: ROUTES.ADMIN_BANNERS,
    icon: Images,
  },
  {
    label: 'Người dùng',
    href: ROUTES.ADMIN_USERS,
    icon: Users,
  },
  {
    label: 'Đơn hàng',
    href: ROUTES.ADMIN_ORDERS,
    icon: ShoppingBag,
  },
  {
    label: 'Resell',
    href: ROUTES.ADMIN_RESELL_REQUESTS,
    icon: RefreshCcw,
  },
  {
    label: 'Voucher',
    href: ROUTES.ADMIN_VOUCHERS,
    icon: TicketPercent,
  },
  {
    label: 'Email',
    href: ROUTES.ADMIN_EMAILS,
    icon: Mail,
  },
  {
    label: 'Server health',
    href: ROUTES.ADMIN_SERVER_HEALTH,
    icon: Activity,
  },
  {
    label: 'Giao hàng',
    href: ROUTES.ADMIN_SHIPPING,
    icon: Truck,
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuthContext()

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Đăng xuất thành công')
      router.replace(ROUTES.LOGIN)
    } catch (error) {
      toast.error('Có lỗi xảy ra khi đăng xuất')
    }
  }

  return (
    // 1. Thay đổi w-64 thành w-60 để sidebar thon gọn hơn, bớt khoảng trống thừa
    <aside className="hidden inset-y-0 left-0 z-50 w-60 bg-slate-900 text-slate-300 transition-all duration-300 ease-in-out lg:static lg:flex lg:translate-x-0">
      <div className="flex h-full w-full flex-col">
        {' '}
        {/* Thêm w-full để khối flex bên trong dãn hết cỡ */}
        <div className="flex h-16 items-center border-b border-slate-800 px-5">
          <Link
            className="flex items-center gap-2"
            href={ROUTES.ADMIN_DASHBOARD}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-mint text-white font-bold">
              A
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Anhà Admin
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-6">
          {/* 2. Thay đổi px-4 thành pl-4 pr-3 để menu áp sát hơn vào cạnh phải */}
          <ul className="space-y-1 pl-4 pr-3">
            {MENU_ITEMS.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon

              return (
                <li key={item.href}>
                  <Link
                    className={classNames(
                      'flex items-center justify-between rounded-lg pl-3 pr-4 py-2.5 text-sm font-medium transition-colors w-full',
                      isActive
                        ? 'bg-slate-800 text-white'
                        : 'hover:bg-slate-800 hover:text-white',
                    )}
                    href={item.href}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={classNames(
                          'h-5 w-5',
                          isActive ? 'text-brand-mint' : 'text-slate-400',
                        )}
                      />
                      <span>{item.label}</span>
                    </div>
                    {isActive && (
                      <ChevronRight className="h-4 w-4 text-brand-mint shrink-0" />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        {/* Cập nhật lại phần padding cho nút đăng xuất ăn nhập với menu bên trên */}
        <div className="border-t border-slate-800 p-4">
          <button
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-red-500/10 hover:text-red-500"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

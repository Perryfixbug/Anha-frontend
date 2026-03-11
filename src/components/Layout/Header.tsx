'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Search,
  Bell,
  ShoppingCart,
  User,
  ChevronDown,
  Lock,
} from 'lucide-react'
import ProductDropdown from '@/components/DropdownMenu/ProductDropdown'
import RoomMegaMenu from '@/components/DropdownMenu/RoomMegaMenu'
import ProfileModal from './ProfileModal'

// 1. Định nghĩa interface cho Payload
interface JwtPayload {
  name?: string
  email?: string
  exp?: number
  [key: string]: any
}

export default function Header() {
  const pathname = usePathname()
  const isLoginPage = pathname === '/login'

  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userInitial, setUserInitial] = useState('U')

  // 2. Hàm giải mã JWT - Đã fix lỗi ép kiểu 'unknown'
  const parseJwt = (token: string): JwtPayload | null => {
    try {
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split('')
          .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join(''),
      )
      // Ép kiểu 'as JwtPayload' ngay tại đây để dứt điểm lỗi dòng 45
      return JSON.parse(jsonPayload) as JwtPayload
    } catch (e) {
      return null
    }
  }

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('access_token')

      if (token) {
        // Line 45: Bây giờ decoded sẽ nhận kiểu JwtPayload | null mà không bị báo lỗi unknown
        const decoded = parseJwt(token)

        if (decoded) {
          if (decoded.exp && decoded.exp * 1000 < Date.now()) {
            localStorage.removeItem('access_token')
            setIsLoggedIn(false)
          } else {
            setIsLoggedIn(true)
            const displayName = decoded.name || decoded.email || 'User'
            setUserInitial(displayName.charAt(0).toUpperCase())
          }
        } else {
          setIsLoggedIn(false)
        }
      } else {
        setIsLoggedIn(false)
      }
    }

    checkAuth()
    window.addEventListener('storage', checkAuth)
    return () => window.removeEventListener('storage', checkAuth)
  }, [pathname])

  return (
    <header className="w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] py-6 sticky top-0 z-50 border-b border-black/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-10">
        {/* LOGO & NAVIGATION */}
        <div className="flex items-center gap-12 flex-shrink-0">
          <Link
            className="text-3xl font-serif font-bold text-brand-dark tracking-tighter"
            href="/"
          >
            Anhà
          </Link>

          <nav className="hidden xl:flex items-center gap-8 text-[16px] font-medium text-brand-dark">
            <div className="group relative py-2">
              <Link
                className="hover:font-bold transition-all flex items-center gap-1"
                href="/products"
              >
                Products{' '}
                <ChevronDown className="w-4 h-4 opacity-50 group-hover:rotate-180 transition-transform" />
              </Link>
              <ProductDropdown />
            </div>

            <div className="group relative py-2">
              <Link
                className="hover:font-bold transition-all flex items-center gap-1"
                href="/rooms"
              >
                Rooms{' '}
                <ChevronDown className="w-4 h-4 opacity-50 group-hover:rotate-180 transition-transform" />
              </Link>
              <RoomMegaMenu />
            </div>

            <Link className="hover:font-bold transition-all" href="/community">
              Community
            </Link>
            <Link
              className="hover:font-bold transition-all"
              href="/inspiration"
            >
              Inspiration
            </Link>
            <Link className="hover:font-bold transition-all" href="/resell">
              Resell
            </Link>
          </nav>
        </div>

        {/* SEARCH & USER ICONS */}
        <div className="flex items-center gap-8 flex-1 justify-end">
          <div className="relative w-full max-w-lg hidden lg:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="w-full pl-11 pr-4 py-2.5 bg-white rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-mint shadow-sm border border-gray-100"
              placeholder="Search for minimalist chair..."
              type="text"
            />
          </div>

          <div className="flex items-center flex-shrink-0 min-w-[120px] justify-end">
            {isLoginPage ? (
              <div className="flex items-center gap-2 text-[13px] font-bold text-brand-dark uppercase tracking-wider animate-in fade-in slide-in-from-right-2 duration-500">
                Secure Login <Lock className="w-3.5 h-3.5 stroke-[2.5px]" />
              </div>
            ) : (
              <div className="flex items-center gap-6 text-brand-dark">
                <button className="hover:text-brand-mint transition-colors">
                  <Bell className="w-5 h-5 stroke-[1.5px]" />
                </button>
                <button className="hover:text-brand-mint transition-colors relative">
                  <ShoppingCart className="w-5 h-5 stroke-[1.5px]" />
                  <span className="absolute -top-1.5 -right-2 bg-brand-mint text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                    2
                  </span>
                </button>

                {isLoggedIn ? (
                  <div className="relative">
                    <button
                      className="w-9 h-9 rounded-full bg-brand-mint text-white border border-brand-mint/20 flex items-center justify-center transition-all hover:scale-105 shadow-sm"
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                    >
                      <span className="text-[14px] font-bold">
                        {userInitial}
                      </span>
                    </button>
                    <ProfileModal
                      isOpen={isProfileOpen}
                      onClose={() => setIsProfileOpen(false)}
                    />
                  </div>
                ) : (
                  <Link
                    className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm hover:border-brand-mint transition-all"
                    href="/login"
                  >
                    <User className="w-4 h-4 text-gray-500" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

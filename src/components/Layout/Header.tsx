import Link from 'next/link'
import { Search, Bell, ChevronDown } from 'lucide-react'
import ProductDropdown from '@/components/DropdownMenu/ProductDropdown'
import RoomMegaMenu from '@/components/DropdownMenu/RoomMegaMenu'
import { ROUTES } from '@/constants/routes'
import ProfileSection from './ProfileSection'
import CartButton from '../cart/CartButton'

export default function Header() {
  return (
    <header className="w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] py-6 sticky top-0 z-50 border-b border-gray-300/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-10">
        {/* LOGO & NAVIGATION */}
        <div className="flex items-center gap-12 flex-shrink-0">
          <Link
            className="text-3xl font-serif font-bold text-brand-dark tracking-tighter"
            href={ROUTES.HOME}
          >
            Anhà
          </Link>

          <nav className="flex items-center gap-8 text-[16px] font-medium text-brand-dark">
            <div className="group relative py-2">
              <button
                className="hover:font-bold transition-all flex items-center gap-1"
                type="button"
              >
                Products{' '}
                <ChevronDown className="w-4 h-4 opacity-50 group-hover:rotate-180 transition-transform" />
              </button>
              <ProductDropdown />
            </div>

            <div className="group relative py-2">
              <button
                className="hover:font-bold transition-all flex items-center gap-1"
                type="button"
              >
                Rooms{' '}
                <ChevronDown className="w-4 h-4 opacity-50 group-hover:rotate-180 transition-transform" />
              </button>
              <RoomMegaMenu />
            </div>

            <Link
              className="hover:font-bold transition-all"
              href="/inspiration"
            >
              Inspiration
            </Link>
            <Link
              className="hover:font-bold transition-all"
              href={ROUTES.RESELL}
            >
              Resell
            </Link>
            <Link
              className="hover:font-bold transition-all"
              href={ROUTES.ABOUT_US}
            >
              About us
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
            <div className="flex items-center gap-6 text-brand-dark">
              <button className="hover:text-brand-mint transition-colors">
                <Bell className="w-5 h-5 stroke-[1.5px]" />
              </button>
              <CartButton />
              <ProfileSection />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

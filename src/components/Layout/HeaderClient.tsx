'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bell, ChevronDown, ChevronRight, Menu, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { ReactNode, useEffect, useState } from 'react'

import { PUBLIC_IMAGES } from '@/constants/public-images'
import { ROUTES } from '@/constants/routes'
import SearchBox from '@/components/Search/SearchBox'
import ProfileSection from './ProfileSection'
import CartButton from '../cart/CartButton'

const productDepartments = [
  {
    categories: ['Armchair', 'Bookshelf', 'Coffee Table', 'Sofa', 'Tv Stand'],
    href: ROUTES.categoryDetail('living-room'),
    image: PUBLIC_IMAGES.LIVING_ROOM,
    label: 'Living Room',
  },
  {
    categories: ['Bed', 'Dresser', 'Mattress', 'Nightstand', 'Wardrobe'],
    href: ROUTES.categoryDetail('bedroom'),
    image: PUBLIC_IMAGES.BED_ROOMM,
    label: 'Bedroom',
  },
  {
    categories: [
      'Bar Stool',
      'Dining Chair',
      'Dining Table',
      'Dinnerware Cabinet',
      'Sideboard',
    ],
    href: ROUTES.categoryDetail('dining-room'),
    image: PUBLIC_IMAGES.DINING_ROOM,
    label: 'Dining Room',
  },
  {
    categories: [
      'Desk',
      'Desk Lamp',
      'Office Bookshelf',
      'Office Chair',
      'Storage Cabinet',
    ],
    href: ROUTES.categoryDetail('home-office'),
    image: PUBLIC_IMAGES.HOME_OFFICE,
    label: 'Home Office',
  },
]

const roomDepartments = [
  {
    href: ROUTES.roomType('living-room'),
    image: PUBLIC_IMAGES.LIVING_ROOM,
    label: 'Living Room',
  },
  {
    href: ROUTES.roomType('bedroom'),
    image: PUBLIC_IMAGES.BED_ROOMM,
    label: 'Bedroom',
  },
  {
    href: ROUTES.roomType('dining-room'),
    image: PUBLIC_IMAGES.DINING_ROOM,
    label: 'Dining Room',
  },
  {
    href: ROUTES.roomType('home-office'),
    image: PUBLIC_IMAGES.HOME_OFFICE,
    label: 'Home Office',
  },
]

const mobileLinks = [
  { href: ROUTES.INSPIRATION, label: 'Inspiration' },
  { href: ROUTES.RESELL, label: 'Resell' },
  { href: ROUTES.ABOUT_US, label: 'About us' },
]

type HeaderClientProps = {
  desktopProductDropdown: ReactNode
  desktopRoomDropdown: ReactNode
}

export default function HeaderClient({
  desktopProductDropdown,
  desktopRoomDropdown,
}: HeaderClientProps) {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProductOpen, setIsProductOpen] = useState(false)
  const [isRoomOpen, setIsRoomOpen] = useState(false)
  const [openProductRoom, setOpenProductRoom] = useState<string | null>(null)

  const closeMobileMenu = () => setIsMobileMenuOpen(false)

  useEffect(() => {
    closeMobileMenu()
    setIsProductOpen(false)
    setIsRoomOpen(false)
    setOpenProductRoom(null)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-300/20 bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-24 lg:gap-10 lg:px-8">
        <div className="flex min-w-0 flex-shrink-0 items-center gap-4 lg:gap-12">
          <button
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-sm text-brand-dark transition hover:bg-white/70 lg:hidden"
            type="button"
            onClick={() => setIsMobileMenuOpen((current) => !current)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>

          <Link
            className="truncate font-serif text-2xl font-bold tracking-tighter text-brand-dark sm:text-3xl"
            href={ROUTES.HOME}
            onClick={closeMobileMenu}
          >
            Anhà
          </Link>

          <nav className="hidden items-center gap-8 text-[16px] font-medium text-brand-dark lg:flex">
            <div className="group relative py-2">
              <button
                className="flex items-center gap-1 transition-all hover:font-bold"
                type="button"
              >
                Products
                <ChevronDown className="h-4 w-4 opacity-50 transition-transform group-hover:rotate-180" />
              </button>
              {desktopProductDropdown}
            </div>

            <div className="group relative py-2">
              <button
                className="flex items-center gap-1 transition-all hover:font-bold"
                type="button"
              >
                Rooms
                <ChevronDown className="h-4 w-4 opacity-50 transition-transform group-hover:rotate-180" />
              </button>
              {desktopRoomDropdown}
            </div>

            <Link
              className="transition-all hover:font-bold"
              href={ROUTES.INSPIRATION}
            >
              Inspiration
            </Link>
            <Link
              className="transition-all hover:font-bold"
              href={ROUTES.RESELL}
            >
              Resell
            </Link>
            <Link
              className="transition-all hover:font-bold"
              href={ROUTES.ABOUT_US}
            >
              About us
            </Link>
          </nav>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-3 sm:gap-5 lg:gap-8">
          <div className="relative hidden w-full max-w-lg lg:block">
            <SearchBox />
          </div>

          <div className="flex flex-shrink-0 items-center justify-end">
            <div className="flex items-center gap-3 text-brand-dark sm:gap-5 lg:gap-6">
              <button
                aria-label="Notifications"
                className="transition-colors hover:text-brand-mint"
                type="button"
              >
                <Bell className="h-5 w-5 stroke-[1.5px]" />
              </button>
              <CartButton />
              <ProfileSection />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`border-t border-black/5 px-4 py-3 lg:hidden ${
          isMobileMenuOpen ? 'hidden' : 'block'
        }`}
      >
        <div className="relative">
          <SearchBox />
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col border-t border-black/5 bg-[#FDF4E8] shadow-sm lg:hidden">
          <nav className="min-h-0 flex-1 overflow-y-auto bg-[#FDF4E8] text-sm font-semibold text-brand-dark [-webkit-overflow-scrolling:touch]">
            <MobileMenuButton
              label="Products"
              open={isProductOpen}
              onClick={() => {
                setIsProductOpen((current) => !current)
                setIsRoomOpen(false)
              }}
            />
            {isProductOpen && (
              <MobileProductGroups
                items={productDepartments}
                openRoom={openProductRoom}
                onNavigate={closeMobileMenu}
                onToggleRoom={(room) =>
                  setOpenProductRoom((current) =>
                    current === room ? null : room,
                  )
                }
              />
            )}

            <MobileMenuButton
              label="Rooms"
              open={isRoomOpen}
              onClick={() => {
                setIsRoomOpen((current) => !current)
                setIsProductOpen(false)
              }}
            />
            {isRoomOpen && (
              <MobileInlineList
                items={roomDepartments}
                seeMoreHref={ROUTES.ROOMS}
                onNavigate={closeMobileMenu}
              />
            )}

            {mobileLinks.map((item) => (
              <Link
                key={item.href}
                className="flex min-h-[72px] items-center justify-between border-b border-black/10 px-5 py-4 text-base font-medium transition hover:bg-[#F3E8DA]"
                href={item.href}
                onClick={closeMobileMenu}
              >
                <span>{item.label}</span>
                <ChevronRight className="h-5 w-5" />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}

function MobileMenuButton({
  label,
  open,
  onClick,
}: {
  label: string
  open?: boolean
  onClick: () => void
}) {
  return (
    <button
      className="flex min-h-[72px] w-full items-center justify-between border-b border-black/10 px-5 py-4 text-base font-medium transition hover:bg-[#F3E8DA]"
      type="button"
      onClick={onClick}
    >
      <span>{label}</span>
      <ChevronDown
        className={`h-5 w-5 transition ${open ? 'rotate-180' : ''}`}
      />
    </button>
  )
}

function MobileInlineList({
  items,
  seeMoreHref,
  onNavigate,
}: {
  items: { href: string; image: string; label: string }[]
  seeMoreHref?: string
  onNavigate: () => void
}) {
  return (
    <div className="bg-[#FDF4E8]">
      {seeMoreHref && (
        <Link
          className="flex min-h-[56px] items-center justify-between border-b border-black/10 px-5 py-3 text-sm font-semibold text-brand-mint"
          href={seeMoreHref}
          onClick={onNavigate}
        >
          <span>See more</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
      {items.map((item) => (
        <Link
          key={item.href}
          className="flex min-h-[76px] items-center gap-4 border-b border-black/10 px-5 py-3 text-base font-medium text-brand-dark transition hover:bg-[#F3E8DA]"
          href={item.href}
          onClick={onNavigate}
        >
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F3E8DA]">
            <Image
              alt={item.label}
              className="object-cover"
              src={item.image}
              fill
            />
          </span>
          <span className="min-w-0 flex-1">{item.label}</span>
          <ChevronRight className="h-5 w-5 shrink-0" />
        </Link>
      ))}
    </div>
  )
}

function MobileProductGroups({
  items,
  openRoom,
  onToggleRoom,
  onNavigate,
}: {
  items: {
    categories: string[]
    href: string
    image: string
    label: string
  }[]
  openRoom: string | null
  onToggleRoom: (room: string) => void
  onNavigate: () => void
}) {
  return (
    <div className="bg-[#FDF4E8]">
      {items.map((item) => {
        const isOpen = openRoom === item.label

        return (
          <div key={item.label} className="border-b border-black/10">
            <div className="flex min-h-[72px] items-center px-5 py-4 transition hover:bg-[#F3E8DA]">
              <button
                className="flex min-w-0 flex-1 items-center justify-between text-left text-base font-medium text-brand-dark"
                type="button"
                onClick={() => onToggleRoom(item.label)}
              >
                <span className="min-w-0 flex-1">{item.label}</span>
                <ChevronDown
                  className={`mx-3 h-5 w-5 shrink-0 transition ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <Link
                className="shrink-0 text-sm font-semibold text-brand-mint underline underline-offset-2"
                href={item.href}
                onClick={onNavigate}
              >
                See more
              </Link>
            </div>

            {isOpen && (
              <div className="bg-[#FDF4E8]">
                {item.categories.map((category) => (
                  <Link
                    key={category}
                    className="flex min-h-[56px] items-center justify-between border-t border-black/10 px-8 py-3 text-sm font-semibold text-brand-dark transition hover:bg-[#F3E8DA]"
                    href={ROUTES.categoryDetail(category.toLowerCase())}
                    onClick={onNavigate}
                  >
                    <span>{category}</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

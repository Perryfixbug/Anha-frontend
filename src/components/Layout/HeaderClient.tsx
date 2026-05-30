'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bell, ChevronDown, ChevronRight, Menu, X } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { ReactNode, useCallback, useEffect, useState } from 'react'

import { Spinner } from '@/components/Loader'
import { PUBLIC_IMAGES } from '@/constants/public-images'
import { ROUTES } from '@/constants/routes'
import SearchBox from '@/components/Search/SearchBox'
import { useAuthContext } from '@/context/auth'
import client from '@/services/request/client'
import ProfileSection from './ProfileSection'
import CartButton from '../cart/CartButton'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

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

type UserNotification = {
  href: string
  id: string
  message: string
  notification_id?: string
  severity: 'info' | 'warning' | 'danger' | 'success'
  title: string
}

type UserNotificationResponse = {
  checked_at: string
  count: number
  items: UserNotification[]
}

const DISMISSED_NOTIFICATION_KEY = 'anha_dismissed_user_notifications'

const getDismissedNotificationIds = () => {
  if (typeof window === 'undefined') return new Set<string>()

  try {
    const raw = window.sessionStorage.getItem(DISMISSED_NOTIFICATION_KEY)
    const ids = raw ? (JSON.parse(raw) as string[]) : []
    return new Set(ids)
  } catch {
    return new Set<string>()
  }
}

const dismissNotificationId = (id: string) => {
  if (typeof window === 'undefined') return

  const ids = getDismissedNotificationIds()
  ids.add(id)
  window.sessionStorage.setItem(
    DISMISSED_NOTIFICATION_KEY,
    JSON.stringify(Array.from(ids)),
  )
}

export default function HeaderClient({
  desktopProductDropdown,
  desktopRoomDropdown,
}: HeaderClientProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { isLogin, loading } = useAuthContext()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProductOpen, setIsProductOpen] = useState(false)
  const [isRoomOpen, setIsRoomOpen] = useState(false)
  const [openProductRoom, setOpenProductRoom] = useState<string | null>(null)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false)
  const [notificationError, setNotificationError] = useState('')
  const [notifications, setNotifications] = useState<UserNotification[]>([])
  const [notificationCount, setNotificationCount] = useState(0)

  const closeMobileMenu = () => setIsMobileMenuOpen(false)

  const loadNotifications = useCallback(async () => {
    if (!isLogin) {
      setNotifications([])
      setNotificationCount(0)
      return
    }

    setIsLoadingNotifications(true)
    setNotificationError('')
    const [data, error] = await client.get('/notifications/me')
    setIsLoadingNotifications(false)

    if (error) {
      setNotifications([])
      setNotificationCount(0)
      setNotificationError('Không tải được thông báo.')
      return
    }

    const payload = data as UserNotificationResponse
    const dismissedIds = getDismissedNotificationIds()
    const nextNotifications = Array.isArray(payload?.items)
      ? payload.items.filter((item) => !dismissedIds.has(item.id))
      : []

    setNotifications(nextNotifications)
    setNotificationCount(nextNotifications.length)
  }, [isLogin])

  useEffect(() => {
    closeMobileMenu()
    setIsProductOpen(false)
    setIsRoomOpen(false)
    setOpenProductRoom(null)
    setIsNotificationOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (loading || !isLogin) {
      setNotifications([])
      setNotificationCount(0)
      return
    }

    loadNotifications()
    const timer = window.setInterval(loadNotifications, 60_000)

    return () => window.clearInterval(timer)
  }, [isLogin, loadNotifications, loading])

  const handleNotificationToggle = () => {
    if (!isLogin) return
    setIsNotificationOpen((current) => !current)
    setIsMobileMenuOpen(false)

    if (!isNotificationOpen) {
      loadNotifications()
    }
  }

  const getSeverityStyle = (severity: UserNotification['severity']) => {
    if (severity === 'danger') return 'bg-red-500'
    if (severity === 'warning') return 'bg-amber-500'
    if (severity === 'success') return 'bg-brand-mint'
    return 'bg-sky-500'
  }

  const handleNotificationClick = async (item: UserNotification) => {
    setIsNotificationOpen(false)
    dismissNotificationId(item.id)
    setNotifications((current) =>
      current.filter((notification) => notification.id !== item.id),
    )
    setNotificationCount((current) => Math.max(0, current - 1))

    if (item.notification_id) {
      await client.put(`/notifications/${item.notification_id}/read`)
    }

    router.push(item.href)
  }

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
              <div className="relative">
                <button
                  aria-label="Thông báo"
                  className={`relative transition-colors hover:text-brand-mint ${
                    !isLogin ? 'cursor-default opacity-50' : ''
                  }`}
                  type="button"
                  onClick={handleNotificationToggle}
                >
                  <Bell className="h-5 w-5 stroke-[1.5px]" />
                  {notificationCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-mint px-1 text-[10px] font-bold leading-none text-white">
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </button>

                {isNotificationOpen && (
                  <div className="absolute right-0 top-full z-50 mt-4 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-sm border border-slate-100 bg-white text-left shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-brand-dark">
                          Thông báo
                        </p>
                        <p className="text-xs font-medium text-brand-gray">
                          Cập nhật đơn hàng, resell và voucher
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
                        <p className="rounded-sm bg-red-50 px-3 py-3 text-sm text-red-600">
                          {notificationError}
                        </p>
                      )}

                      {!isLoadingNotifications &&
                        !notificationError &&
                        notifications.length === 0 && (
                          <p className="px-3 py-4 text-sm text-brand-gray">
                            Hiện chưa có thông báo mới.
                          </p>
                        )}

                      {!isLoadingNotifications &&
                        !notificationError &&
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            className="flex w-full gap-3 rounded-sm px-3 py-3 text-left transition hover:bg-[#FCF8F3]"
                            type="button"
                            onClick={() => {
                              handleNotificationClick(item).catch(
                                () => undefined,
                              )
                            }}
                          >
                            <span
                              className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${getSeverityStyle(
                                item.severity,
                              )}`}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-bold text-brand-dark">
                                {item.title}
                              </span>
                              <span className="mt-1 line-clamp-2 block text-xs leading-5 text-brand-gray">
                                {item.message}
                              </span>
                            </span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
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
              src={optimizeCloudinaryUrl(item.image)}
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

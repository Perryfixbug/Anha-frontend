'use client'

import Link from 'next/link'
import { prettyString } from '@/utils/string'
import { ROUTES } from '@/constants/routes'

export default function RoomDetailBreadcrumb({
  roomName,
  roomTypeSlug,
  roomTypeLabel,
}: {
  roomName: string
  roomTypeSlug?: string
  roomTypeLabel?: string
}) {
  const roomType = roomTypeSlug || ''
  const label = prettyString(roomTypeLabel || roomType || 'Rooms')
  const href = roomType ? ROUTES.roomType(roomType) : ROUTES.ROOMS

  return (
    <nav className="text-xs text-gray-500 mb-4">
      <Link className="hover:underline" href={ROUTES.HOME}>
        Home
      </Link>
      {' / '}
      <Link className="hover:underline" href={href}>
        {label}
      </Link>
      {' / '}
      <span className="text-brand-dark">{roomName}</span>
    </nav>
  )
}

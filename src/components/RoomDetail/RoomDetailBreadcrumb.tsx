'use client'

import Link from 'next/link'

export default function RoomDetailBreadcrumb({
  roomName,
}: {
  roomName: string
}) {
  return (
    <nav className="text-xs text-gray-500 mb-4">
      <Link className="hover:underline" href="/">
        Home
      </Link>{' '}
      /{' '}
      <Link className="hover:underline" href="/rooms">
        Rooms
      </Link>{' '}
      / <span className="text-brand-dark">{roomName}</span>
    </nav>
  )
}

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ChevronRight } from 'lucide-react'

import { PUBLIC_IMAGES } from '@/constants/public-images'
import { ROUTES } from '@/constants/routes'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const rooms = [
  { name: 'Living Room', image: PUBLIC_IMAGES.LIVING_ROOM },
  { name: 'Bedroom', image: PUBLIC_IMAGES.BED_ROOMM },
  { name: 'Dining Room', image: PUBLIC_IMAGES.DINING_ROOM },
  { name: 'Home Office', image: PUBLIC_IMAGES.HOME_OFFICE },
]

const getRoomHref = (roomName: string) =>
  ROUTES.roomType(roomName.toLowerCase().replace(/\s+/g, '-'))

export default function RoomMegaMenu({
  variant = 'desktop',
}: {
  variant?: 'desktop' | 'mobile'
}) {
  if (variant === 'mobile') {
    return (
      <details className="group/room bg-[#FDF4E8]">
        <summary className="flex cursor-pointer list-none items-center justify-between border-b border-black/10 px-5 py-5 text-base font-semibold text-brand-dark">
          <span>Rooms</span>
          <ChevronRight className="h-5 w-5 transition group-open/room:rotate-90" />
        </summary>

        <div className="bg-[#FDF4E8]">
          <Link
            className="flex items-center justify-between border-b border-black/10 px-5 py-4 text-lg font-bold text-brand-dark"
            href={ROUTES.ROOMS}
          >
            <span>Rooms</span>
            <span className="text-sm font-semibold text-brand-mint">
              See all
            </span>
          </Link>

          {rooms.map((room) => (
            <Link
              key={room.name}
              className="flex items-center gap-4 border-b border-black/10 px-5 py-3 text-base font-medium text-brand-dark transition hover:bg-white/70"
              href={getRoomHref(room.name)}
            >
              <span className="relative h-12 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F3E8DA]">
                <Image
                  alt={room.name}
                  className="object-cover"
                  src={optimizeCloudinaryUrl(room.image)}
                  fill
                />
              </span>
              <span className="min-w-0 flex-1">{room.name}</span>
              <ChevronRight className="h-5 w-5 shrink-0" />
            </Link>
          ))}
        </div>
      </details>
    )
  }

  return (
    <div className="absolute -left-20 top-full hidden pt-2 animate-in fade-in slide-in-from-top-1 duration-300 group-hover:block">
      <div className="flex h-[300px] w-[700px] gap-2 rounded-sm border border-black/10 bg-[#FDF4E8] p-4 shadow-2xl">
        {rooms.map((room) => (
          <Link
            key={room.name}
            className="group/item relative h-full flex-1 overflow-hidden rounded-sm transition-all duration-500 ease-in-out hover:flex-[4]"
            href={getRoomHref(room.name)}
          >
            <Image
              alt={room.name}
              className="object-cover transition-transform duration-700 group-hover/item:scale-105"
              src={optimizeCloudinaryUrl(room.image)}
              fill
            />

            <div className="absolute inset-0 bg-black/20 transition-colors duration-500 group-hover/item:bg-black/10" />

            <div className="absolute bottom-4 left-4 right-4 z-10">
              <span className="block whitespace-nowrap text-[16px] font-bold text-white drop-shadow-md transition-all duration-500 group-hover/item:text-[20px]">
                {room.name}
              </span>

              <div className="mt-2 opacity-0 transition-opacity delay-200 duration-500 group-hover/item:opacity-100">
                <span className="text-[12px] text-white underline underline-offset-4">
                  Explore more
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

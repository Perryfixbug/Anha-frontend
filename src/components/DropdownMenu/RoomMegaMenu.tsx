'use client'

import Link from 'next/link'
import Image from 'next/image'
import { PUBLIC_IMAGES } from '@/constants/public-images'
import { ROUTES } from '@/constants/routes'

const rooms = [
  { name: 'Living Room', image: PUBLIC_IMAGES.LIVING_ROOM },
  { name: 'Bedroom', image: PUBLIC_IMAGES.BED_ROOMM },
  { name: 'Dining Room', image: PUBLIC_IMAGES.DINING_ROOM },
  { name: 'Home Office', image: PUBLIC_IMAGES.HOME_OFFICE },
]

export default function RoomMegaMenu() {
  return (
    <div className="absolute top-full -left-20 hidden group-hover:block pt-2 animate-in fade-in slide-in-from-top-1 duration-300">
      {/* Container chính với độ rộng cố định để các hình co giãn bên trong */}
      <div className="bg-[#FDF4E8] shadow-2xl border border-black/10 p-4 rounded-sm flex gap-2 w-[700px] h-[300px]">
        {rooms.map((room) => (
          <Link
            // Sắp xếp theo A-Z: className (C) -> href (H) -> key (K)
            key={room.name}
            className="relative flex-1 hover:flex-[4] h-full overflow-hidden rounded-sm transition-all duration-500 ease-in-out group/item"
            href={ROUTES.roomType(room.name.toLowerCase().replace(' ', '-'))}
          >
            {/* Ảnh nền */}
            <Image
              // Sắp xếp theo A-Z: alt (A) -> className (C) -> fill (F) -> src (S)
              alt={room.name}
              className="object-cover transition-transform duration-700 group-hover/item:scale-105"
              src={room.image}
              fill
            />

            {/* Overlay tối nhẹ để chữ nổi bật, sẽ mờ đi khi hình to lên */}
            <div className="absolute inset-0 bg-black/20 group-hover/item:bg-black/10 transition-colors duration-500" />

            {/* Tên phòng - Hiển thị dọc khi hình nhỏ, xoay ngang khi hình to */}
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <span className="text-white font-bold text-[16px] whitespace-nowrap drop-shadow-md block transition-all duration-500 group-hover/item:text-[20px]">
                {room.name}
              </span>

              {/* Nút bấm giả hiện ra khi hình to lên */}
              <div className="mt-2 opacity-0 group-hover/item:opacity-100 transition-opacity duration-500 delay-200">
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

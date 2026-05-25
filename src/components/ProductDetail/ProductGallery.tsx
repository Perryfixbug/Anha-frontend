'use client'

import type { TouchEvent } from 'react'
import { useRef } from 'react'
import Image from 'next/image'

const SWIPE_THRESHOLD = 45

export default function ProductGallery({
  productName,
  images,
  activeIndex,
  onChangeIndex,
}: {
  productName: string
  images: string[]
  activeIndex: number
  onChangeIndex: (index: number) => void
}) {
  const touchStartXRef = useRef<number | null>(null)
  const touchStartYRef = useRef<number | null>(null)
  const galleryMain = images[activeIndex] || '/placeholder.webp'

  const showPrevious = () =>
    onChangeIndex(activeIndex === 0 ? images.length - 1 : activeIndex - 1)

  const showNext = () =>
    onChangeIndex(activeIndex === images.length - 1 ? 0 : activeIndex + 1)

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0]
    touchStartXRef.current = touch.clientX
    touchStartYRef.current = touch.clientY
  }

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (
      images.length < 2 ||
      touchStartXRef.current === null ||
      touchStartYRef.current === null
    ) {
      return
    }

    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - touchStartXRef.current
    const deltaY = touch.clientY - touchStartYRef.current

    touchStartXRef.current = null
    touchStartYRef.current = null

    if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaY) > 60) {
      return
    }

    if (deltaX < 0) {
      showNext()
    } else {
      showPrevious()
    }
  }

  return (
    <div className="space-y-4">
      <div
        className="relative flex aspect-[4/3] w-full max-h-[520px] touch-pan-y items-center justify-center overflow-hidden rounded-lg bg-gray-100"
        onTouchEnd={handleTouchEnd}
        onTouchStart={handleTouchStart}
      >
        <Image
          alt={productName}
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          src={galleryMain}
          fill
        />

        {images.length > 1 && (
          <>
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-600 hover:text-brand-mint transition-colors z-10"
              type="button"
              onClick={showPrevious}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15 19l-7-7 7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-600 hover:text-brand-mint transition-colors z-10"
              type="button"
              onClick={showNext}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
          </>
        )}

        {images.length > 0 && (
          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm z-10">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex snap-x gap-4 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch]">
          {images.map((img, index) => (
            <button
              key={img + index}
              className={`relative h-20 w-20 flex-shrink-0 snap-start cursor-pointer overflow-hidden rounded border-2 bg-gray-200 ${
                activeIndex === index
                  ? 'border-brand-mint'
                  : 'border-transparent hover:border-brand-mint'
              }`}
              type="button"
              onClick={() => onChangeIndex(index)}
            >
              <Image
                alt={`${productName} ${index + 1}`}
                className="object-cover"
                sizes="96px"
                src={img}
                fill
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

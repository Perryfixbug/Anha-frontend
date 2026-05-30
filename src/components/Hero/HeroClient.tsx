'use client'

import type { TouchEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import { Hero } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { prettyString } from '@/utils/string'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'
import { useRouter } from 'next/navigation'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const AUTO_SCROLL_INTERVAL = 4000
const SWIPE_THRESHOLD = 45

const getHeroImage = (item?: Hero | null) =>
  item?.image_url ||
  item?.product?.images?.[0]?.image_url ||
  item?.product?.image_url ||
  '/placeholder.webp'

export default function HeroClient({
  carousel,
  adData,
}: {
  carousel: Hero[]
  adData: Hero | null
}) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [isAdVisible, setIsAdVisible] = useState(true)
  const touchStartXRef = useRef<number | null>(null)
  const touchStartYRef = useRef<number | null>(null)
  const router = useRouter()

  const leftIndex = (currentSlideIndex - 1 + carousel.length) % carousel.length
  const rightIndex = (currentSlideIndex + 1) % carousel.length

  const getPositionClass = (index: number) => {
    if (index === currentSlideIndex)
      return `
        -translate-x-1/2 scale-100 opacity-100 z-20 md:translate-x-[30%]
      `

    if (index === leftIndex)
      return `
        -translate-x-[160%] scale-95 opacity-0 z-10 md:translate-x-[-80%] md:scale-90 md:opacity-40 md:blur-[1px]
      `

    if (index === rightIndex)
      return `
        translate-x-[60%] scale-95 opacity-0 z-10 md:translate-x-[140%] md:scale-90 md:opacity-40 md:blur-[1px]
      `

    return `opacity-0 pointer-events-none`
  }

  const nextSlide = () => setCurrentSlideIndex((p) => (p + 1) % carousel.length)

  const prevSlide = () =>
    setCurrentSlideIndex((p) => (p - 1 + carousel.length) % carousel.length)

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0]
    touchStartXRef.current = touch.clientX
    touchStartYRef.current = touch.clientY
  }

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) {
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
      nextSlide()
    } else {
      prevSlide()
    }
  }

  //  AUTO SLIDE
  useEffect(() => {
    if (!carousel.length) return

    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % carousel.length)
    }, AUTO_SCROLL_INTERVAL)

    return () => clearInterval(interval)
  }, [carousel.length])

  if (!carousel.length) return null

  return (
    <section className="relative w-full overflow-hidden bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pb-10 pt-2 md:pb-20">
      <div className="relative z-30 mx-auto flex h-12 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <div className="absolute left-1/2 flex -translate-x-1/2 gap-2 sm:gap-3">
          {carousel.map((_, index) => (
            <button
              key={index}
              className={`flex h-[24px] w-[24px] items-center justify-center rounded-full border transition-all sm:h-[27px] sm:w-[27px]
                ${
                  index === currentSlideIndex
                    ? 'border-brand-mint'
                    : 'border-transparent'
                }
              `}
              onClick={() => setCurrentSlideIndex(index)}
            >
              <div
                className={`h-[9px] w-[9px] rounded-full sm:h-[11px] sm:w-[11px] ${
                  index === currentSlideIndex ? 'bg-brand-mint' : 'bg-[#D8D8D8]'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="absolute right-4 flex gap-2 sm:gap-4">
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E0F4EE] text-brand-mint sm:h-12 sm:w-12"
            onClick={prevSlide}
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-mint text-white sm:h-12 sm:w-12"
            onClick={nextSlide}
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>
      </div>

      <div
        className="relative mt-3 h-[430px] w-full touch-pan-y sm:h-[500px] md:mt-6 md:h-[540px]"
        onTouchEnd={handleTouchEnd}
        onTouchStart={handleTouchStart}
      >
        {carousel.map((item, index) => (
          <div
            key={index}
            className={`
              absolute left-1/2 top-0 h-full w-[88%] md:left-0 md:w-[60%]
              transform-gpu will-change-transform
              transition-all duration-700
              ease-[cubic-bezier(0.22,1,0.36,1)]
              ${getPositionClass(index)}
            `}
          >
            <div className="relative w-full h-full bg-[#E5E5E5] overflow-hidden rounded-sm shadow-2xl">
              <Image
                alt={item.product?.name || ''}
                className="object-cover"
                priority={index === currentSlideIndex}
                src={optimizeCloudinaryUrl(getHeroImage(item))}
                fill
              />

              {index === currentSlideIndex && (
                <button
                  className="group absolute inset-x-4 bottom-4 z-30 flex items-end justify-between gap-4 bg-white/85 px-4 py-4 text-start backdrop-blur-md hover:bg-white/70 sm:bottom-6 sm:right-6 sm:left-auto sm:min-w-[320px] sm:px-6 sm:py-5 md:bottom-8 md:right-8 md:px-8 md:py-6"
                  onClick={() =>
                    router.push(
                      ROUTES.productDetail(
                        carousel[currentSlideIndex].product?.public_id,
                      ),
                    )
                  }
                >
                  <div>
                    <h3 className="line-clamp-2 text-lg font-bold text-brand-dark sm:text-2xl">
                      {item.product?.name}
                    </h3>

                    <p className="mb-1 text-xs text-brand-gray sm:text-sm">
                      {prettyString(item.product?.category?.name || '')}
                    </p>

                    <p className="mt-2 text-base font-bold text-brand-dark sm:mt-3 sm:text-xl">
                      {formatPrice(item.product?.real_price || 0)}
                    </p>
                  </div>

                  <Link
                    className="group-hover:text-brand-mint transition-colors"
                    href={ROUTES.productDetail(item.product?.public_id)}
                  >
                    <ArrowRight className="w-6 h-6" />
                  </Link>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isAdVisible && adData && (
        <div className="pointer-events-none absolute inset-x-4 top-16 z-40 flex items-center justify-center sm:left-[8%] sm:right-auto sm:top-20 md:left-[20%] md:top-14">
          <div className="pointer-events-auto relative max-h-[calc(100vh-6rem)] w-full overflow-y-auto rounded-sm border border-white/80 bg-white/90 p-4 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in sm:max-w-md sm:p-5 md:p-6">
            <button
              className="absolute right-3 top-3 z-10 text-gray-500 hover:text-red-500"
              onClick={() => setIsAdVisible(false)}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-center sm:gap-5">
              <div className="relative h-44 w-full overflow-hidden rounded-sm bg-slate-100 sm:h-56 sm:w-40 sm:shrink-0">
                <Image
                  alt={adData.product?.name || ''}
                  className="object-cover"
                  src={getHeroImage(adData)}
                  fill
                />
              </div>

              <div className="min-w-0 sm:max-w-xs">
                <h2 className="mb-2 pr-7 text-xl font-semibold leading-tight sm:mb-3 sm:text-2xl">
                  {adData.product?.name}
                </h2>

                <p className="mb-4 line-clamp-4 text-sm leading-6 text-gray-600 sm:mb-5">
                  {adData.product?.description}
                </p>

                <p className="mb-4 text-lg font-bold sm:mb-6">
                  {formatPrice(adData.product?.real_price || 0)}
                </p>

                <Link
                  className="block bg-[#66b18f] px-6 py-3 text-center font-semibold text-white hover:bg-[#5aa381]"
                  href={ROUTES.productDetail(adData.product?.public_id || '')}
                >
                  Shop Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

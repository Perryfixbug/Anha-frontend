'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import { Hero } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { prettyString } from '@/utils/string'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'
import { useRouter } from 'next/navigation'

const AUTO_SCROLL_INTERVAL = 4000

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
  const router = useRouter()

  const leftIndex = (currentSlideIndex - 1 + carousel.length) % carousel.length
  const rightIndex = (currentSlideIndex + 1) % carousel.length

  const getPositionClass = (index: number) => {
    if (index === currentSlideIndex)
      return `
        translate-x-[30%] scale-100 opacity-100 z-20
      `

    if (index === leftIndex)
      return `
        translate-x-[-80%] scale-90 opacity-40 z-10 blur-[1px]
      `

    if (index === rightIndex)
      return `
        translate-x-[140%] scale-90 opacity-40 z-10 blur-[1px]
      `

    return `opacity-0 pointer-events-none`
  }

  const nextSlide = () => setCurrentSlideIndex((p) => (p + 1) % carousel.length)

  const prevSlide = () =>
    setCurrentSlideIndex((p) => (p - 1 + carousel.length) % carousel.length)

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
    <section className="relative w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pt-2 pb-16 md:pb-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-30 flex items-center h-12">
        <div className="absolute left-1/2 -translate-x-1/2 flex gap-3">
          {carousel.map((_, index) => (
            <button
              key={index}
              className={`w-[27px] h-[27px] rounded-full border flex items-center justify-center transition-all
                ${
                  index === currentSlideIndex
                    ? 'border-brand-mint'
                    : 'border-transparent'
                }
              `}
              onClick={() => setCurrentSlideIndex(index)}
            >
              <div
                className={`w-[11px] h-[11px] rounded-full ${
                  index === currentSlideIndex ? 'bg-brand-mint' : 'bg-[#D8D8D8]'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="absolute right-4 flex gap-4">
          <button
            className="w-[48px] h-[48px] rounded-full bg-[#E0F4EE] flex items-center justify-center text-brand-mint"
            onClick={prevSlide}
          >
            <ChevronLeft />
          </button>

          <button
            className="w-[48px] h-[48px] rounded-full bg-brand-mint flex items-center justify-center text-white"
            onClick={nextSlide}
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="relative w-full mt-6 h-[540px]">
        {carousel.map((item, index) => (
          <div
            key={index}
            className={`
              absolute top-0 w-[60%] h-full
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
                src={getHeroImage(item)}
                fill
              />

              {index === currentSlideIndex && (
                <button
                  className="absolute bottom-8 right-8 z-30 bg-white/80 backdrop-blur-md 
                              px-8 py-6 flex text-start items-end gap-10 min-w-[320px] group hover:bg-white/60"
                  onClick={() =>
                    router.push(
                      ROUTES.productDetail(
                        carousel[currentSlideIndex].product?.public_id,
                      ),
                    )
                  }
                >
                  <div>
                    <h3 className="text-2xl font-bold text-brand-dark">
                      {item.product?.name}
                    </h3>

                    <p className="text-sm text-brand-gray mb-1">
                      {prettyString(item.product?.category?.name || '')}
                    </p>

                    <p className="text-xl font-bold text-brand-dark mt-3">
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
        <div className="absolute left-[20%] top-14 flex items-center justify-center pointer-events-none z-40">
          <div className="bg-white/75 backdrop-blur-xl p-6 rounded-sm w-full max-w-md border border-white/80 pointer-events-auto animate-in fade-in zoom-in shadow-2xl relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={() => setIsAdVisible(false)}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-5">
              <div className="shrink-0 w-40 h-56 relative rounded-sm overflow-hidden">
                <Image
                  alt={adData.product?.name || ''}
                  className="object-cover"
                  src={getHeroImage(adData)}
                  fill
                />
              </div>

              <div className="max-w-xs">
                <h2 className="text-2xl font-semibold mb-3">
                  {adData.product?.name}
                </h2>

                <p className="text-sm text-gray-600 mb-5">
                  {adData.product?.description}
                </p>

                <p className="text-lg font-bold mb-6">
                  {formatPrice(adData.product?.real_price || 0)}
                </p>

                <Link
                  className="bg-[#66b18f] text-white px-6 py-2.5 block text-center hover:bg-[#5aa381]"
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

'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import { heroModel } from '@/services/models/heroModel'
import { Hero, HeroType } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { prettyString } from '@/utils/string'
import Link from 'next/link'

export default function HeroSection() {
  const [carousel, setCarousel] = useState<Hero[]>([])
  const [adData, setAdData] = useState<Hero | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [isAdVisible, setIsAdVisible] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      const [carouselResponse, adResponse] = await Promise.all([
        heroModel.getAllNoPaginate({ limit: 10, type: HeroType.CAROUSEL }),
        heroModel.getAllNoPaginate({ limit: 1, type: HeroType.AD }),
      ])
      if(carouselResponse[1] || adResponse[1]) {
        setIsLoading(false)
        return
      }
      setCarousel(carouselResponse[0] || [])
      setAdData(adResponse[0]?.[0] || null)
      setIsLoading(false)
    }
    fetchData()
  }, [])

  const nextSlide = () => {
    if (carousel.length > 0) {
      setCurrentSlideIndex((prev) => (prev + 1) % carousel.length)
    }
  }

  const prevSlide = () => {
    if (carousel.length > 0) {
      setCurrentSlideIndex((prev) => (prev - 1 + carousel.length) % carousel.length)
    }
  }

  if (isLoading) {
    return (
      <section className="w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pt-2 pb-16 h-[650px] animate-pulse">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-center">
          <div className="w-[60%] h-[540px] bg-gray-200 rounded-sm ml-[20%]" />
        </div>
      </section>
    )
  }

  if (carousel.length === 0) return null

  const leftIndex = (currentSlideIndex - 1 + carousel.length) % carousel.length
  const rightIndex = (currentSlideIndex + 1) % carousel.length

  return (
    <section className="relative w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pt-2 pb-16 md:pb-20 overflow-hidden">
      {/* 1. NÚT ĐIỀU KHIỂN */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-30 flex items-center h-12">
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3">
          {carousel.map((_, index) => (
            <button
              key={index}
              className={`flex items-center justify-center w-[27px] h-[27px] rounded-full border transition-all duration-300 ${
                index === currentSlideIndex
                  ? 'border-brand-mint'
                  : 'border-transparent'
              }`}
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
        <div className="absolute right-4 sm:right-6 lg:right-8 flex items-center gap-4">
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

      {/* 2. SLIDER CHÍNH */}
      <div className="relative w-full mt-6 h-[540px]">
        {/* Ảnh Trái */}
        <div className="absolute top-0 w-[60%] h-full left-[-27%] opacity-40 transition-all duration-700 ease-in-out z-10 scale-90 origin-right">
          <div className="relative w-full h-full bg-[#E5E5E5] overflow-hidden rounded-sm">
            <Image
              alt="prev"
              className="object-cover"
              src={carousel[leftIndex].image_url || 'placeholder.jpg'}
              fill
            />
          </div>
        </div>

        {/* Ảnh Giữa (Lệch phải) */}
        <div className="absolute top-0 w-[60%] h-full left-[35%] transition-all duration-700 ease-in-out z-20 bg-white shadow-2xl scale-100">
          <div className="relative w-full h-full bg-[#E5E5E5] overflow-hidden rounded-sm">
            <Image
              alt={carousel[currentSlideIndex].product?.name || ''}
              className="object-cover"
              src={carousel[currentSlideIndex].image_url || 'placeholder.jpg'}
              fill
              priority
            />
            <div className="absolute bottom-8 right-8 z-30 bg-white/80 backdrop-blur-md px-8 py-6 flex items-end gap-10 min-w-[320px]">
              <div>
                <h3 className="text-2xl font-bold text-brand-dark">
                  {carousel[currentSlideIndex].product?.name || ''}
                </h3>
                <p className="text-sm text-brand-gray mb-1">
                  {prettyString(carousel[currentSlideIndex].product?.category?.name || '')}
                </p>
                <p className="text-xl font-bold text-brand-dark mt-3">
                  {formatPrice(carousel[currentSlideIndex].product?.real_price || 0)}
                </p>
              </div>
              <button className="text-brand-dark hover:text-brand-mint transition-colors">
                <Link href={`/products/${carousel[currentSlideIndex].product?.public_id}`}>
                  <ArrowRight className="w-6 h-6" />
                </Link>
              </button>
            </div>
          </div>
        </div>

        {/* Ảnh Phải */}
        <div className="absolute top-0 w-[60%] h-full left-[97%] opacity-40 transition-all duration-700 ease-in-out z-10 scale-90 origin-left">
          <div className="relative w-full h-full bg-[#E5E5E5] overflow-hidden rounded-sm">
            <Image
              alt="next"
              className="object-cover"
              src={carousel[rightIndex].image_url || 'placeholder.jpg'}
              fill
            />
          </div>
        </div>
      </div>

      {/* 3. QUẢNG CÁO POPUP */}
      {isAdVisible && adData && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 pointer-events-none z-40">
          <div className="bg-[#f5efe6]/95 backdrop-blur-xl p-6 rounded-sm w-full max-w-lg border border-gray-300 pointer-events-auto mr-auto animate-in fade-in zoom-in shadow-2xl">
            
            {/* CLOSE */}
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={() => setIsAdVisible(false)}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-6 items-center p-2">
              
              {/* IMAGE */}
              <div className="w-[40%] h-56 relative rounded-sm overflow-hidden bg-gray-100">
                <Image
                  alt={adData.product?.name || ''}
                  className="object-cover"
                  src={adData.image_url || 'placeholder.jpg'}
                  fill
                />
              </div>

              {/* CONTENT */}
              <div className="w-[60%]">
                <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                  {adData.product?.name || ''}
                </h2>

                {/* DESCRIPTION */}
                <p className="text-gray-600 text-sm leading-relaxed mb-5">
                  {adData.product?.description}
                </p>

                <p className="text-lg font-bold text-gray-900 mb-6">
                  {formatPrice(adData.product?.real_price || 0)}
                </p>

                <Link
                  className="bg-[#66b18f] text-white px-6 py-2.5 w-full block text-center hover:bg-[#5aa381] transition-colors"
                  href={`/products/${adData.product?.public_id}`}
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

'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import { heroModel } from '@/services/models/heroModel'
import { HeroType } from '@/types'

interface SlideData {
  id: number
  bgImage: string
  altText: string
  tagName: string
  tagCategory: string
  tagPrice: string
}

const mockSlides: SlideData[] = [
  {
    id: 1,
    bgImage:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541094/Room1_d0upyr.jpg',
    altText: 'Ảnh Sofa Xanh Phòng Khách',
    tagName: 'Blawhaus',
    tagCategory: 'Cozy arm chair',
    tagPrice: '8.500.000 VNĐ',
  },
]

export default function Hero() {
  const [slides, setSlides] = useState<SlideData[]>([])
  const [adData, setAdData] = useState<SlideData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [isAdVisible, setIsAdVisible] = useState(true)

  const formatHeroData = (item: any): SlideData => ({
    id: item.id,
    bgImage: item.image_url || item.product?.image_url,
    altText: item.product?.name || 'Sản phẩm nội thất Anhà',
    tagName: item.product?.name || 'Bộ sưu tập mới',
    tagCategory:
      item.product?.material ||
      item.product?.short_description ||
      'Minimalist Furniture',
    tagPrice: item.product?.origin_price
      ? new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(parseFloat(item.product.origin_price))
      : 'Liên hệ',
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [carouselData, carouselError] = await heroModel.getAllNoPaginate({
          limit: 10,
          type: HeroType.CAROUSEL,
        })
        const [adDataRes, adError] = await heroModel.getAllNoPaginate({
          limit: 1,
          type: HeroType.AD,
        })

        const toArray = (raw: any): any[] =>
          Array.isArray(raw) ? raw : raw?.data ?? raw?.items ?? []

        const carouselItems: any[] =
          !carouselError && carouselData ? toArray(carouselData) : []
        const adItems: any[] = !adError && adDataRes ? toArray(adDataRes) : []

        if (carouselItems.length > 0) {
          setSlides(carouselItems.map(formatHeroData))
        } else {
          setSlides(mockSlides)
        }

        if (adItems.length > 0) {
          setAdData(formatHeroData(adItems[0]))
        } else {
          setAdData(null)
        }
      } catch (err) {
        console.error('Lỗi fetch Hero:', err)
        setSlides(mockSlides)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const nextSlide = () => {
    if (slides.length > 0) {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length)
    }
  }

  const prevSlide = () => {
    if (slides.length > 0) {
      setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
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

  if (slides.length === 0) return null

  const leftIndex = (currentSlideIndex - 1 + slides.length) % slides.length
  const rightIndex = (currentSlideIndex + 1) % slides.length

  return (
    <section className="relative w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pt-2 pb-16 md:pb-20 overflow-hidden">
      {/* 1. NÚT ĐIỀU KHIỂN */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-30 flex items-center h-12">
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3">
          {slides.map((_, index) => (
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
              src={slides[leftIndex].bgImage}
              fill
            />
          </div>
        </div>

        {/* Ảnh Giữa (Lệch phải) */}
        <div className="absolute top-0 w-[60%] h-full left-[35%] transition-all duration-700 ease-in-out z-20 bg-white shadow-2xl scale-100">
          <div className="relative w-full h-full bg-[#E5E5E5] overflow-hidden rounded-sm">
            <Image
              alt={slides[currentSlideIndex].altText}
              className="object-cover"
              src={slides[currentSlideIndex].bgImage}
              fill
              priority
            />
            <div className="absolute bottom-8 right-8 z-30 bg-white/80 backdrop-blur-md px-8 py-6 flex items-end gap-10 min-w-[320px]">
              <div>
                <h3 className="text-2xl font-bold text-brand-dark">
                  {slides[currentSlideIndex].tagName}
                </h3>
                <p className="text-sm text-brand-gray mb-1">
                  {slides[currentSlideIndex].tagCategory}
                </p>
                <p className="text-xl font-bold text-brand-dark mt-3">
                  {slides[currentSlideIndex].tagPrice}
                </p>
              </div>
              <button className="text-brand-dark hover:text-brand-mint transition-colors">
                <ArrowRight className="w-6 h-6" />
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
              src={slides[rightIndex].bgImage}
              fill
            />
          </div>
        </div>
      </div>

      {/* 3. QUẢNG CÁO POPUP */}
      {isAdVisible && adData && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 pointer-events-none z-40">
          <div className="bg-white/95 backdrop-blur-xl p-6 rounded-sm w-full max-w-lg border border-gray-100 pointer-events-auto mr-auto animate-in fade-in zoom-in shadow-2xl">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
              onClick={() => setIsAdVisible(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex gap-6 items-center p-2">
              <div className="w-[40%] h-56 relative rounded-sm overflow-hidden bg-gray-100">
                <Image
                  alt={adData.altText}
                  className="object-cover"
                  src={adData.bgImage}
                  fill
                />
              </div>
              <div className="w-[60%]">
                <h2 className="text-2xl font-bold text-brand-dark mb-2">
                  {adData.tagName}
                </h2>
                <p className="text-brand-gray text-sm mb-4 line-clamp-2">
                  Ưu đãi đặc biệt dành riêng cho bạn từ Anhà.
                </p>
                <p className="text-lg font-bold text-brand-dark mb-6">
                  {adData.tagPrice}
                </p>
                <button className="bg-brand-mint text-white px-6 py-2.5 w-full hover:bg-brand-mintHover">
                  Shop Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

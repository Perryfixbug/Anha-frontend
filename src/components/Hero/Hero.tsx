'use client'

import { useState } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'

const slidesData = [
  {
    id: 1,
    bgImage: '/feature.png',
    altText: 'Ảnh Sofa Xanh Phòng Khách',
    tagName: 'Blawhaus',
    tagCategory: 'Cozy arm chair',
    tagPrice: '8.500.000 VNĐ',
  },
  {
    id: 2,
    bgImage: '/feature.png',
    altText: 'Sofa Bohauss 2 chỗ ngồi',
    tagName: 'Bohauss',
    tagCategory: 'Luxury big sofa 2-seat',
    tagPrice: '17.000.000 VNĐ',
  },
  {
    id: 3,
    bgImage: '/feature.png',
    altText: 'Kệ tủ màu trắng tối giản',
    tagName: 'Khauss',
    tagCategory: 'Minimalist Storage',
    tagPrice: '12.000.000 VNĐ',
  },
]

export default function Hero() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(1)
  const [isAdVisible, setIsAdVisible] = useState(true)

  const nextSlide = () =>
    setCurrentSlideIndex((prev) => (prev + 1) % slidesData.length)
  const prevSlide = () =>
    setCurrentSlideIndex(
      (prev) => (prev - 1 + slidesData.length) % slidesData.length,
    )

  const renderImageFallback = (imageUrl: string, altText: string) => (
    <div className="relative w-full h-full bg-[#E5E5E5] flex items-center justify-center overflow-hidden rounded-sm">
      <span className="text-gray-400 font-medium px-4 text-center z-0">
        {altText}
      </span>
      {imageUrl && (
        <Image
          alt={altText}
          className="object-cover z-10"
          src={imageUrl}
          fill
          priority
        />
      )}
    </div>
  )

  return (
    <section className="relative w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pt-2 pb-16 md:pb-20 overflow-hidden">
      {/* 1. ĐIỀU KHIỂN CAROUSEL - VỀ LỀ CŨ max-w-7xl */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-30 flex items-center h-12">
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3">
          {slidesData.map((_, index) => {
            const isActive = index === currentSlideIndex
            return (
              <button
                key={index}
                className={`flex items-center justify-center w-[27px] h-[27px] rounded-full border transition-all duration-300 ${
                  isActive ? 'border-brand-mint' : 'border-transparent'
                }`}
                onClick={() => setCurrentSlideIndex(index)}
              >
                <div
                  className={`w-[11px] h-[11px] rounded-full ${
                    isActive ? 'bg-brand-mint' : 'bg-[#D8D8D8]'
                  }`}
                />
              </button>
            )
          })}
        </div>

        <div className="absolute right-4 sm:right-6 lg:right-8 flex items-center gap-4">
          <button
            className="w-[48px] h-[48px] rounded-full bg-[#E0F4EE] flex items-center justify-center text-brand-mint hover:bg-brand-mint/20 transition-transform active:scale-95"
            onClick={prevSlide}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            className="w-[48px] h-[48px] rounded-full bg-brand-mint flex items-center justify-center text-white hover:bg-brand-mintHover transition-transform active:scale-95"
            onClick={nextSlide}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* 2. CONTAINER ẢNH - VỀ CHIỀU CAO 540px CŨ */}
      <div className="relative w-full mt-6 h-[540px]">
        {/* Ảnh Trái */}
        <div className="absolute top-0 w-[60%] h-full left-[-27%] opacity-40 transition-all duration-700 ease-in-out z-10">
          {renderImageFallback(
            slidesData[
              (currentSlideIndex - 1 + slidesData.length) % slidesData.length
            ].bgImage,
            slidesData[
              (currentSlideIndex - 1 + slidesData.length) % slidesData.length
            ].altText,
          )}
        </div>

        {/* Ảnh Giữa */}
        <div className="absolute top-0 w-[60%] h-full left-[35%] transition-all duration-700 ease-in-out z-20 bg-white shadow-2xl">
          {renderImageFallback(
            slidesData[currentSlideIndex].bgImage,
            slidesData[currentSlideIndex].altText,
          )}

          {/* Tag thông tin */}
          <div className="absolute bottom-8 right-8 z-30 bg-white/80 backdrop-blur-md px-8 py-6 flex items-end gap-10 min-w-[320px]">
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-1000">
              <h3 className="text-2xl font-bold text-brand-dark">
                {slidesData[currentSlideIndex].tagName}
              </h3>
              <p className="text-sm text-brand-gray mb-1">
                {slidesData[currentSlideIndex].tagCategory}
              </p>
              <p className="text-xl font-bold text-brand-dark mt-3">
                {slidesData[currentSlideIndex].tagPrice}
              </p>
            </div>
            <button className="text-brand-dark hover:text-brand-mint transition-colors">
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Ảnh Phải */}
        <div className="absolute top-0 w-[60%] h-full left-[97%] opacity-40 transition-all duration-700 ease-in-out z-10">
          {renderImageFallback(
            slidesData[(currentSlideIndex + 1) % slidesData.length].bgImage,
            slidesData[(currentSlideIndex + 1) % slidesData.length].altText,
          )}
        </div>
      </div>

      {/* 3. CỬA SỔ QUẢNG CÁO - VỀ max-w-7xl CŨ */}
      {isAdVisible && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 pointer-events-none z-40">
          <div className="bg-white/95 backdrop-blur-xl p-6 rounded-sm w-full max-w-lg border border-gray-100 pointer-events-auto mr-auto animate-in fade-in zoom-in duration-500 shadow-2xl">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors"
              onClick={() => setIsAdVisible(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex gap-6 items-center">
              <div className="w-[40%] h-56 rounded-sm overflow-hidden bg-gray-100 flex items-center justify-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  Quảng cáo
                </span>
              </div>
              <div className="w-[60%] text-left">
                <h2 className="text-2xl font-san font-bold text-brand-dark mb-2">
                  Bàn trắng bốn chân
                </h2>
                <p className="text-brand-gray text-sm mb-4 leading-relaxed line-clamp-2">
                  Nằm trong bộ sưu tập blaw.... với thiết kế tối giản cực sang
                  trọng.
                </p>
                <p className="text-lg font-bold text-brand-dark mb-6">
                  2.500.000 VNĐ
                </p>
                <button className="bg-brand-mint text-white px-6 py-2.5 text-sm font-medium w-full hover:bg-brand-mintHover transition-colors shadow-sm">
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

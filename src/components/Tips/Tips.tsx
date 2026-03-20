'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PUBLIC_IMAGES } from '@/constants/public-images'

// Dữ liệu mock cho các bài viết (Tips & Tricks)
const articles = [
  {
    id: 1,
    title: 'How to create a living room to love',
    date: '20 Jan 2026',
    image: PUBLIC_IMAGES.LIVING_ROOM, 
  },
  {
    id: 2,
    title: 'Solution for clean look working space',
    date: '10 Jan 2026',
    image: PUBLIC_IMAGES.HOME_OFFICE,
  },
  {
    id: 3,
    title: 'Make your cooking activity more fun with good setup',
    date: '20 Jan 2026',
    image: PUBLIC_IMAGES.DINING_ROOM,
  },
  {
    id: 4,
    title: '5 ways to decorate your bedroom',
    date: '15 Feb 2026',
    image: PUBLIC_IMAGES.BED_ROOMM,
  },
  {
    id: 5,
    title: 'Choosing the right minimalist furniture',
    date: '02 Mar 2026',
    image: PUBLIC_IMAGES.LIVING_ROOM,
  },
]

export default function Tips() {
  const [currentIndex, setCurrentIndex] = useState(0)

  // Số lượng thẻ hiển thị trên Desktop (có thể điều chỉnh tùy layout thực tế)
  const visibleCards = 3
  const maxIndex = Math.max(0, articles.length - visibleCards)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev < maxIndex ? prev + 1 : 0))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxIndex))
  }

  const goToSlide = (index: number) => {
    // Đảm bảo không trượt quá số lượng cho phép
    setCurrentIndex(Math.min(index, maxIndex))
  }

  return (
    <section className="w-full bg-white py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* TIÊU ĐỀ SECTION */}
        <h2 className="text-3xl md:text-4xl font-serif text-brand-dark text-center mb-12">
          Tips & Tricks
        </h2>

        {/* WRAPPER CHỨA CAROUSEL VÀ NÚT */}
        <div className="relative group">
          {/* VÙNG CHỨA CÁC THẺ (TRACK) */}
          <div className="overflow-hidden px-2 py-4">
            <div
              className="flex gap-6 transition-transform duration-500 ease-in-out"
              // Dịch chuyển dựa trên width của thẻ (khoảng 33.33% trên desktop)
              style={{
                transform: `translateX(calc(-${
                  currentIndex * (100 / visibleCards)
                }% - ${currentIndex * (24 / visibleCards)}px))`,
              }}
            >
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-white drop-shadow-sm hover:drop-shadow-md transition-shadow duration-300 cursor-pointer"
                >
                  {/* Ảnh bài viết */}
                  <div className="relative w-full aspect-[4/3] overflow-hidden">
                    <Image alt={article.title} src={article.image} fill />
                  </div>

                  {/* Nội dung bài viết */}
                  <div className="p-6">
                    <h3 className="text-[19px] font-bold text-brand-dark leading-snug mb-3 line-clamp-2 min-h-[56px]">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-400 font-medium">
                      {article.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* NÚT ĐIỀU HƯỚNG: TRÁI */}
          <button
            className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-6 w-12 h-12 bg-white rounded-full flex items-center justify-center text-brand-mint shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-10 hover:bg-brand-mint hover:text-white transition-colors"
            onClick={prevSlide}
          >
            <ChevronLeft className="w-6 h-6 ml-1" />
          </button>

          {/* NÚT ĐIỀU HƯỚNG: PHẢI */}
          <button
            className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-6 w-12 h-12 bg-white rounded-full flex items-center justify-center text-brand-mint shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-10 hover:bg-brand-mint hover:text-white transition-colors"
            onClick={nextSlide}
          >
            <ChevronRight className="w-6 h-6 mr-1" />
          </button>
        </div>

        {/* DOTS PAGINATION */}
        <div className="flex items-center justify-center gap-4 mt-10">
          {/* Tính toán số lượng dot cần thiết dựa trên tổng bài viết và số thẻ hiển thị */}
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              className="relative flex items-center justify-center w-6 h-6 rounded-full"
              onClick={() => goToSlide(index)}
            >
              {index === currentIndex ? (
                <>
                  <span className="absolute w-6 h-6 rounded-full border border-brand-mint" />
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-mint" />
                </>
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-[#D8D8D8] hover:bg-brand-mint/50 transition-colors" />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

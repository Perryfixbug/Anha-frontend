'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowRight, ChevronRight } from 'lucide-react'

// Dữ liệu mock cho các phòng
const slidesData = [
  {
    id: '01',
    room: 'Bed Room',
    title: 'Inner Peace',
    img: 'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541094/Room1_d0upyr.jpg', // Trung nhớ thay link ảnh thật vào nhé
  },
  {
    id: '02',
    room: 'Living Room',
    title: 'Minimalist Vibe',
    img: 'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541103/Room2_pibiyz.jpg',
  },
  {
    id: '03',
    room: 'Dining Room',
    title: 'Family Time',
    img: 'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541094/Room1_d0upyr.jpg',
  },
  {
    id: '04',
    room: 'Work Space',
    title: 'Creative Corner',
    img: 'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541103/Room2_pibiyz.jpg',
  },
]

export default function RoomInspiration() {
  const [activeIndex, setActiveIndex] = useState(0)

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % slidesData.length)
  }

  const goToSlide = (index: number) => {
    setActiveIndex(index)
  }

  return (
    <section className="w-full bg-[#FDF4E8] py-12 md:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-10 lg:gap-8">
        {/* 1. CỘT TRÁI: TEXT & NÚT */}
        <div className="w-full lg:w-[40%] text-center lg:text-left z-10">
          <h2 className="text-3xl md:text-4xl font-serif text-brand-dark leading-none">
            50+ Beautiful rooms inspiration
          </h2>
          <p className="text-[#666666] text-sm md:text-base mb-8 pr-0 lg:pr-10">
            Our designer already made a lot of beautiful prototipe of rooms that
            inspire you
          </p>
          <button className="bg-brand-mint text-white px-8 py-3 hover:bg-brand-mint/90 transition-all shadow-sm">
            Explore More
          </button>
        </div>

        {/* 2. CỘT PHẢI: CAROUSEL SLIDER */}
        <div className="w-full lg:w-[60%] relative">
          {/* Track chứa các slide */}
          {/* Dùng translateX để trượt slider. 424px = chiều rộng slide (400px) + gap (24px) */}
          <div
            className="flex gap-6 transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${activeIndex * (400 + 24)}px)` }}
          >
            {slidesData.map((slide, index) => {
              const isActive = index === activeIndex

              return (
                <div
                  key={index}
                  className={`relative flex-shrink-0 transition-all duration-700 ease-in-out ${
                    isActive
                      ? 'w-[300px] md:w-[400px] h-[450px] md:h-[582px]'
                      : 'w-[280px] md:w-[372px] h-[400px] md:h-[486px] mt-0 md:mt-12 opacity-80'
                  }`}
                >
                  <Image
                    alt={slide.title}
                    className="object-cover rounded-sm"
                    src={slide.img}
                    fill
                  />

                  {/* OVERLAY: Chỉ hiện trên slide đang active */}
                  {isActive && (
                    <div className="absolute bottom-6 left-6 flex items-end animate-in fade-in slide-in-from-bottom-4 duration-500 z-20">
                      {/* Box trắng */}
                      <div className="bg-white/90 backdrop-blur-sm p-6 flex flex-col justify-center min-w-[200px]">
                        <div className="flex items-center gap-2 text-[#666666] text-sm font-medium mb-2">
                          <span>{slide.id}</span>
                          <span className="w-4 h-[1px] bg-[#666666]" />
                          <span>{slide.room}</span>
                        </div>
                        <h3 className="text-2xl font-bold text-[#333333]">
                          {slide.title}
                        </h3>
                      </div>
                      {/* Nút mũi tên cạnh box trắng */}
                      <button className="bg-brand-mint text-white w-12 h-12 flex items-center justify-center hover:bg-brand-mint/90 transition-colors">
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* NÚT NEXT SLIDE MÀU TRẮNG (Chỉ hiện trên desktop hoặc absolute đẹp mắt) */}
          <button
            className="hidden md:flex absolute top-1/2 -translate-y-1/2 right-4 w-12 h-12 bg-white rounded-full items-center justify-center text-brand-mint shadow-lg z-30 hover:scale-110 transition-transform"
            onClick={nextSlide}
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* DOTS PAGINATION */}
          <div className="absolute -bottom-10 left-0 md:left-[424px] flex items-center gap-4 justify-center md:justify-start w-full md:w-auto">
            {slidesData.map((_, index) => (
              <button
                key={index}
                className={`flex items-center justify-center transition-all ${
                  index === activeIndex
                    ? 'w-[27px] h-[27px] rounded-full border border-brand-mint'
                    : 'w-[11px] h-[11px] rounded-full bg-[#D8D8D8] hover:bg-brand-mint/50'
                }`}
                onClick={() => goToSlide(index)}
              >
                {index === activeIndex && (
                  <div className="w-[11px] h-[11px] rounded-full bg-brand-mint" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import type { TouchEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { articleModel } from '@/services/models/articleModel'
import { Article, ArticleType } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export default function RoomInspiration() {
  const [articles, setArticles] = useState<Article[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideStep, setSlideStep] = useState(324)
  const touchStartXRef = useRef<number | null>(null)
  const touchStartYRef = useRef<number | null>(null)

  useEffect(() => {
    articleModel
      .getAllNoPaginate({ type: ArticleType.INSPIRATION, limit: 6 } as any)
      .then(([payload]) => setArticles(payload || []))
  }, [])

  useEffect(() => {
    const updateSlideStep = () => {
      setSlideStep(window.innerWidth >= 768 ? 424 : 324)
    }

    updateSlideStep()
    window.addEventListener('resize', updateSlideStep)

    return () => window.removeEventListener('resize', updateSlideStep)
  }, [])

  if (articles.length === 0) return null

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % articles.length)
  }

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + articles.length) % articles.length)
  }

  const goToSlide = (index: number) => {
    setActiveIndex(index)
  }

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

    if (Math.abs(deltaX) < 45 || Math.abs(deltaY) > 60) return

    if (deltaX < 0) {
      nextSlide()
    } else {
      prevSlide()
    }
  }

  return (
    <section className="w-full overflow-hidden bg-[#FDF4E8] py-12 md:py-20">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 px-4 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
        <div className="z-10 w-full text-center lg:w-[40%] lg:text-left">
          <h2 className="font-serif text-3xl leading-none text-brand-dark md:text-4xl">
            50+ Beautiful rooms inspiration
          </h2>
          <p className="mb-8 pr-0 text-sm text-[#666666] md:text-base lg:pr-10">
            Our designer already made a lot of beautiful rooms that inspire you
          </p>
          <Link
            className="inline-flex bg-brand-mint px-8 py-3 text-white shadow-sm transition-all hover:bg-brand-mint/90"
            href={ROUTES.INSPIRATION}
          >
            Explore More
          </Link>
        </div>

        <div
          className="relative w-full touch-pan-y lg:w-[60%]"
          onTouchEnd={handleTouchEnd}
          onTouchStart={handleTouchStart}
        >
          <div
            className="flex gap-6 transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${activeIndex * slideStep}px)` }}
          >
            {articles.map((article, index) => {
              const isActive = index === activeIndex

              return (
                <div
                  key={article.id}
                  className={`relative flex-shrink-0 transition-all duration-700 ease-in-out ${
                    isActive
                      ? 'h-[450px] w-[300px] md:h-[582px] md:w-[400px]'
                      : 'mt-0 h-[400px] w-[280px] opacity-80 md:mt-12 md:h-[486px] md:w-[372px]'
                  }`}
                >
                  <img
                    alt={article.title}
                    className="h-full w-full rounded-sm object-cover"
                    src={optimizeCloudinaryUrl(article.cover_image || '/placeholder.webp')}
                  />

                  {isActive && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 absolute bottom-6 left-6 z-20 flex items-end duration-500">
                      <div className="flex min-w-[200px] flex-col justify-center bg-white/90 p-6 backdrop-blur-sm">
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#666666]">
                          <span>{String(index + 1).padStart(2, '0')}</span>
                          <span className="h-[1px] w-4 bg-[#666666]" />
                          <span>Inspiration</span>
                        </div>
                        <h3 className="text-2xl font-bold text-[#333333]">
                          {article.title}
                        </h3>
                      </div>
                      <Link
                        className="flex h-12 w-12 items-center justify-center bg-brand-mint text-white transition-colors hover:bg-brand-mint/90"
                        href={ROUTES.articleDetail(article.type, article.slug)}
                      >
                        <ArrowRight className="h-5 w-5" />
                      </Link>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <button
            className="absolute right-4 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-mint shadow-lg transition-transform hover:scale-110 md:flex"
            onClick={nextSlide}
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute -bottom-10 left-0 flex w-full items-center justify-center gap-4 md:left-[424px] md:w-auto md:justify-start">
            {articles.map((_, index) => (
              <button
                key={index}
                className={`flex items-center justify-center transition-all ${
                  index === activeIndex
                    ? 'h-[27px] w-[27px] rounded-full border border-brand-mint'
                    : 'h-[11px] w-[11px] rounded-full bg-[#D8D8D8] hover:bg-brand-mint/50'
                }`}
                onClick={() => goToSlide(index)}
              >
                {index === activeIndex && (
                  <div className="h-[11px] w-[11px] rounded-full bg-brand-mint" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import type { TouchEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ArticleCard } from '@/components/ArticleCard'
import { articleModel } from '@/services/models/articleModel'
import { Article, ArticleType } from '@/types'

export default function Tips() {
  const [articles, setArticles] = useState<Article[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [visibleCards, setVisibleCards] = useState(1)
  const touchStartXRef = useRef<number | null>(null)
  const touchStartYRef = useRef<number | null>(null)

  useEffect(() => {
    articleModel
      .getAllNoPaginate({ type: ArticleType.TIP, limit: 8 } as any)
      .then(([payload]) => setArticles(payload || []))
  }, [])

  useEffect(() => {
    const updateVisibleCards = () => {
      if (window.innerWidth >= 1024) {
        setVisibleCards(3)
      } else if (window.innerWidth >= 640) {
        setVisibleCards(2)
      } else {
        setVisibleCards(1)
      }
    }

    updateVisibleCards()
    window.addEventListener('resize', updateVisibleCards)

    return () => window.removeEventListener('resize', updateVisibleCards)
  }, [])

  const maxIndex = Math.max(0, articles.length - visibleCards)

  useEffect(() => {
    setCurrentIndex((current) => Math.min(current, maxIndex))
  }, [maxIndex])

  if (articles.length === 0) return null

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev < maxIndex ? prev + 1 : 0))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxIndex))
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(Math.min(index, maxIndex))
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
    <section className="w-full bg-white py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-12 text-center font-serif text-3xl text-brand-dark md:text-4xl">
          Tips & Tricks
        </h2>

        <div className="group relative">
          <div
            className="overflow-hidden px-2 py-4 touch-pan-y"
            onTouchEnd={handleTouchEnd}
            onTouchStart={handleTouchStart}
          >
            <div
              className="flex gap-6 transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(calc(-${
                  currentIndex * (100 / visibleCards)
                }% - ${currentIndex * (24 / visibleCards)}px))`,
              }}
            >
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="w-full flex-shrink-0 sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                >
                  <ArticleCard article={article} />
                </div>
              ))}
            </div>
          </div>

          <button
            className="absolute -left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-mint shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-colors hover:bg-brand-mint hover:text-white md:-left-6"
            onClick={prevSlide}
          >
            <ChevronLeft className="ml-1 h-6 w-6" />
          </button>

          <button
            className="absolute -right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-mint shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-colors hover:bg-brand-mint hover:text-white md:-right-6"
            onClick={nextSlide}
          >
            <ChevronRight className="mr-1 h-6 w-6" />
          </button>
        </div>

        <div className="mt-10 flex items-center justify-center gap-4">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              className="relative flex h-6 w-6 items-center justify-center rounded-full"
              onClick={() => goToSlide(index)}
            >
              {index === currentIndex ? (
                <>
                  <span className="absolute h-6 w-6 rounded-full border border-brand-mint" />
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-mint" />
                </>
              ) : (
                <span className="h-2.5 w-2.5 rounded-full bg-[#D8D8D8] transition-colors hover:bg-brand-mint/50" />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

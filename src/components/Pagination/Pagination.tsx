'use client'

import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  scrollToTop?: boolean
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  scrollToTop = true,
}: PaginationProps) {
  const pageCount = Math.max(1, Number(totalPages) || 1)
  const activePage = Math.min(Math.max(1, Number(currentPage) || 1), pageCount)

  if (pageCount <= 1) return null

  const handlePageChange = (page: number) => {
    const nextPage = Math.min(Math.max(1, page), pageCount)
    onPageChange(nextPage)
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Tạo mảng các số trang hiển thị
  const getPages = () => {
    const pages: (number | string)[] = []
    const range = 2 // Số trang hiển thị xung quanh trang hiện tại

    for (let i = 1; i <= pageCount; i++) {
      if (
        i === 1 ||
        i === pageCount ||
        (i >= activePage - range && i <= activePage + range)
      ) {
        pages.push(i)
      } else if (i === activePage - range - 1 || i === activePage + range + 1) {
        pages.push('...')
      }
    }
    return pages.filter((v, i, a) => v !== '...' || a[i - 1] !== '...')
  }

  return (
    <div className="mt-12 flex justify-center items-center gap-2">
      <button
        aria-label="Previous Page"
        className="flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 bg-white text-slate-600 hover:border-brand-mint hover:text-brand-mint disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        disabled={activePage === 1}
        onClick={() => handlePageChange(activePage - 1)}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div className="flex items-center gap-2">
        {getPages().map((p, i) =>
          p === '...' ? (
            <span
              key={`dots-${i}`}
              className="w-10 text-center text-slate-400 font-bold"
            >
              ...
            </span>
          ) : (
            <button
              key={p}
              className={`w-10 h-10 rounded-md text-sm font-black transition-all ${
                activePage === p
                  ? 'bg-brand-mint text-white shadow-lg shadow-brand-mint/20'
                  : 'bg-white border border-slate-200 text-slate-500 hover:border-brand-mint hover:text-brand-mint'
              }`}
              onClick={() => handlePageChange(p as number)}
            >
              {p}
            </button>
          ),
        )}
      </div>

      <button
        aria-label="Next Page"
        className="flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 bg-white text-slate-600 hover:border-brand-mint hover:text-brand-mint disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        disabled={activePage === pageCount}
        onClick={() => handlePageChange(activePage + 1)}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}

export default Pagination

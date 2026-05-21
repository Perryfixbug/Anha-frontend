'use client'

import { ReactNode } from 'react'
import { Pagination } from '@/components/Pagination/Pagination'

interface AdminTableSectionProps {
  children: ReactNode
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  scrollToTop?: boolean
  containerClassName?: string
}

export const AdminTableSection = ({
  children,
  currentPage,
  totalPages,
  onPageChange,
  scrollToTop = false,
  containerClassName,
}: AdminTableSectionProps) => {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1)
  const safeCurrentPage = Math.min(
    Math.max(1, Number(currentPage) || 1),
    safeTotalPages,
  )

  return (
    <>
      <div
        className={
          containerClassName ||
          'rounded-md border border-slate-200 bg-white overflow-hidden'
        }
      >
        {children}
      </div>

      <Pagination
        currentPage={safeCurrentPage}
        scrollToTop={scrollToTop}
        totalPages={safeTotalPages}
        onPageChange={onPageChange}
      />
    </>
  )
}

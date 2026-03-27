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
        currentPage={currentPage}
        scrollToTop={scrollToTop}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </>
  )
}

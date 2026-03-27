'use client'

import { Search } from 'lucide-react'

export interface AdminSearchFilterOption {
  label: string
  value: string
}

export interface AdminSearchFilterConfig {
  id: string
  ariaLabel: string
  value: string
  onChange: (value: string) => void
  options: AdminSearchFilterOption[]
  allLabel?: string
  allValue?: string
  widthClassName?: string
}

interface AdminSearchToolbarProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchAriaLabel?: string
  searchPlaceholder?: string
  resultCount: number
  resultLabel: string
  totalPrefix?: string
  showInlineTotal?: boolean
  filters?: AdminSearchFilterConfig[]
}

export const AdminSearchToolbar = ({
  searchValue,
  onSearchChange,
  searchAriaLabel = 'Tìm kiếm',
  searchPlaceholder = 'Tìm kiếm...',
  resultCount,
  resultLabel,
  totalPrefix = 'Tổng',
  showInlineTotal = true,
  filters = [],
}: AdminSearchToolbarProps) => {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            aria-label={searchAriaLabel}
            className="w-full rounded-md border border-slate-100 bg-slate-50 py-4 pl-12 pr-4 text-sm font-medium focus:border-brand-mint focus:outline-none transition-all"
            placeholder={searchPlaceholder}
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {filters.map((filter) => (
          <div
            key={filter.id}
            className={`${filter.widthClassName || 'sm:w-64'} relative`}
          >
            <select
              aria-label={filter.ariaLabel}
              className="w-full rounded-md border border-slate-100 bg-slate-50 py-4 px-5 text-sm font-bold text-slate-700 focus:border-brand-mint focus:outline-none transition-all appearance-none cursor-pointer"
              id={filter.id}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
            >
              <option value={filter.allValue ?? ''}>
                {filter.allLabel || 'Tất cả'}
              </option>
              {filter.options.map((option) => (
                <option
                  key={`${filter.id}-${option.value}`}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                className="h-4 w-4 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M19 9l-7 7-7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        ))}

        {showInlineTotal && (
          <div className="sm:ml-auto flex items-center justify-end px-1">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider whitespace-nowrap">
              {totalPrefix} {Number(resultCount || 0).toLocaleString('vi-VN')}{' '}
              {resultLabel}
            </span>
          </div>
        )}
      </div>

      {!showInlineTotal && (
        <div className="mt-3 text-xs font-medium text-slate-500">
          Hiển thị{' '}
          <span className="font-bold text-slate-700">
            {Number(resultCount || 0).toLocaleString('vi-VN')}
          </span>{' '}
          {resultLabel}
        </div>
      )}
    </div>
  )
}

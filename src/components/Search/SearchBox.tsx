'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Search, X } from 'lucide-react'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Spinner } from '@/components/Loader'
import {
  flattenSearchResults,
  SearchResult,
  searchSite,
} from '@/services/models/searchModel'
import { formatPrice } from '@/utils/format-price'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

interface SearchBoxProps {
  className?: string
  placeholder?: string
}

const TYPE_LABEL: Record<SearchResult['type'], string> = {
  article: 'Article',
  product: 'Product',
  room: 'Room',
}

export default function SearchBox({
  className = '',
  placeholder = 'Search for minimalist chair...',
}: SearchBoxProps) {
  const router = useRouter()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [dropdownRect, setDropdownRect] = useState<{
    left: number
    top: number
    width: number
  } | null>(null)
  const [results, setResults] = useState<SearchResult[]>([])

  const normalizedQuery = query.trim()
  const shouldShowDropdown = isFocused && normalizedQuery.length >= 1
  const searchHref = useMemo(
    () => `/search?q=${encodeURIComponent(normalizedQuery)}`,
    [normalizedQuery],
  )

  const updateDropdownRect = () => {
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect) return

    setDropdownRect({
      left: rect.left,
      top: rect.bottom + 8,
      width: rect.width,
    })
  }

  useEffect(() => {
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsFocused(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)

    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [])

  useEffect(() => {
    if (!shouldShowDropdown) return

    updateDropdownRect()
    window.addEventListener('resize', updateDropdownRect)
    window.addEventListener('scroll', updateDropdownRect, true)

    return () => {
      window.removeEventListener('resize', updateDropdownRect)
      window.removeEventListener('scroll', updateDropdownRect, true)
    }
  }, [shouldShowDropdown])

  useEffect(() => {
    if (normalizedQuery.length < 1) {
      setResults([])
      setIsLoading(false)
      setErrorMessage('')
      return
    }

    let isCurrent = true
    setIsLoading(true)

    const timer = window.setTimeout(async () => {
      try {
        const nextResults = await searchSite(normalizedQuery)
        if (!isCurrent) return

        setResults(flattenSearchResults(nextResults).slice(0, 8))
        setErrorMessage('')
      } catch {
        if (!isCurrent) return
        setResults([])
        setErrorMessage('Search is not available right now.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }, 250)

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [normalizedQuery])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!normalizedQuery) return
    setIsFocused(false)
    router.push(searchHref)
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form className="relative" onSubmit={handleSubmit}>
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="w-full rounded-sm border border-gray-100 bg-white py-2.5 pl-11 pr-10 text-sm shadow-sm outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint"
          placeholder={placeholder}
          type="text"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            updateDropdownRect()
          }}
          onFocus={() => {
            setIsFocused(true)
            updateDropdownRect()
          }}
        />
        {query && (
          <button
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-brand-dark"
            type="button"
            onClick={() => {
              setQuery('')
              setResults([])
            }}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {shouldShowDropdown && dropdownRect && (
        <div
          className="fixed z-[9999] overflow-hidden rounded-sm border border-black/10 bg-white shadow-xl"
          style={{
            left: dropdownRect.left,
            top: dropdownRect.top,
            width: dropdownRect.width,
          }}
        >
          {isLoading && (
            <div className="flex justify-center px-4 py-4">
              <Spinner size="sm" />
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="px-4 py-4 text-sm font-medium text-red-500">
              {errorMessage}
            </div>
          )}

          {!isLoading && !errorMessage && results.length === 0 && (
            <div className="px-4 py-4 text-sm font-medium text-brand-gray">
              No results found.
            </div>
          )}

          {!isLoading && !errorMessage && results.length > 0 && (
            <div className="max-h-[420px] overflow-y-auto">
              {results.map((result) => (
                <Link
                  key={`${result.type}-${result.href}`}
                  className="flex gap-3 border-b border-black/5 px-3 py-3 transition hover:bg-[#FDF4E8]"
                  href={result.href}
                  onClick={() => setIsFocused(false)}
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F3E8DA]">
                    {result.image ? (
                      <Image
                        alt={result.title}
                        className="object-cover"
                        src={optimizeCloudinaryUrl(result.image)}
                        fill
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-brand-mint/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-mint">
                        {TYPE_LABEL[result.type]}
                      </span>
                      {result.meta && (
                        <span className="truncate text-xs font-medium text-brand-gray">
                          {result.meta}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-brand-dark">
                      {result.title}
                    </p>
                    {result.price ? (
                      <p className="mt-1 text-xs font-medium text-brand-dark">
                        {formatPrice(result.price)}
                      </p>
                    ) : (
                      <p className="mt-1 line-clamp-1 text-xs text-brand-gray">
                        {result.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}

              <Link
                className="block px-4 py-3 text-center text-sm font-semibold text-brand-mint transition hover:bg-[#FDF4E8]"
                href={searchHref}
                onClick={() => setIsFocused(false)}
              >
                View all results
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { ProductCard } from '@/components/ProductCard'
import { RoomSetCard } from '@/components/RoomSetCard'
import {
  SearchResult,
  SearchResults,
  searchSite,
} from '@/services/models/searchModel'
import { formatPrice } from '@/utils/format-price'

type SearchTab = keyof SearchResults

const TABS: { key: SearchTab; label: string; emptyLabel: string }[] = [
  { key: 'products', label: 'Products', emptyLabel: 'products' },
  { key: 'rooms', label: 'Rooms', emptyLabel: 'room sets' },
  { key: 'articles', label: 'Articles', emptyLabel: 'articles' },
]

const EMPTY_RESULTS: SearchResults = {
  articles: [],
  products: [],
  rooms: [],
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = useMemo(
    () => searchParams.get('q')?.trim() || '',
    [searchParams],
  )
  const [activeTab, setActiveTab] = useState<SearchTab>('products')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResults>(EMPTY_RESULTS)

  useEffect(() => {
    let isCurrent = true

    async function runSearch() {
      if (!query) {
        setResults(EMPTY_RESULTS)
        return
      }

      setLoading(true)
      const data = await searchSite(query)
      if (!isCurrent) return

      setResults(data)
      if (data.products.length) {
        setActiveTab('products')
      } else if (data.rooms.length) {
        setActiveTab('rooms')
      } else if (data.articles.length) {
        setActiveTab('articles')
      }
      setLoading(false)
    }

    runSearch()

    return () => {
      isCurrent = false
    }
  }, [query])

  const activeResults = results[activeTab]
  const activeTabConfig = TABS.find((tab) => tab.key === activeTab) || TABS[0]
  const total =
    results.products.length + results.rooms.length + results.articles.length

  return (
    <main className="bg-white">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-brand-mint">
            Search
          </p>
          <h1 className="font-serif text-4xl text-brand-dark md:text-5xl">
            {query ? `Results for "${query}"` : 'Search Anhà'}
          </h1>
          <p className="mt-4 text-base font-medium leading-7 text-slate-500">
            {query
              ? 'Browse matching products, room sets and articles in one place.'
              : 'Search products, room sets and articles across Anhà.'}
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-3 border-b border-slate-200">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`relative -mb-px px-1 pb-4 text-sm font-semibold transition ${
                activeTab === tab.key
                  ? 'text-brand-dark'
                  : 'text-slate-400 hover:text-brand-dark'
              }`}
              type="button"
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              <span className="ml-2 rounded-full bg-[#FDF4E8] px-2 py-0.5 text-xs text-brand-mint">
                {results[tab.key].length}
              </span>
              {activeTab === tab.key && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-mint" />
              )}
            </button>
          ))}
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-md bg-slate-100"
              />
            ))}
          </div>
        )}

        {!loading && query && total === 0 && (
          <EmptyState message="No results found." />
        )}

        {!loading && query && total > 0 && activeResults.length === 0 && (
          <EmptyState
            message={`No ${activeTabConfig.emptyLabel} matched this keyword.`}
          />
        )}

        {!loading && activeResults.length > 0 && (
          <SearchResultsView activeTab={activeTab} results={activeResults} />
        )}
      </section>
    </main>
  )
}

function SearchResultsView({
  activeTab,
  results,
}: {
  activeTab: SearchTab
  results: SearchResult[]
}) {
  if (activeTab === 'products') {
    const products = results.flatMap((result) =>
      result.product ? [result.product] : [],
    )

    return (
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    )
  }

  if (activeTab === 'rooms') {
    const rooms = results.flatMap((result) =>
      result.room ? [result.room] : [],
    )

    return (
      <div className="flex flex-col">
        {rooms.map((room) => (
          <RoomSetCard key={room.id} room={room} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {results.map((result) => (
        <ArticleSearchResultCard
          key={`${result.type}-${result.href}`}
          result={result}
        />
      ))}
    </div>
  )
}

function ArticleSearchResultCard({ result }: { result: SearchResult }) {
  return (
    <Link
      className="flex gap-4 rounded-sm border border-black/10 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      href={result.href}
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-[#F3E8DA]">
        {result.image ? (
          <Image
            alt={result.title}
            className="object-cover"
            src={result.image}
            fill
          />
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        {result.meta && (
          <span className="text-xs font-medium uppercase tracking-wide text-brand-mint">
            {result.meta}
          </span>
        )}
        <h2 className="mt-2 line-clamp-2 text-lg font-semibold text-brand-dark">
          {result.title}
        </h2>
        {result.price ? (
          <p className="mt-2 text-sm font-medium text-brand-dark">
            {formatPrice(result.price)}
          </p>
        ) : (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-brand-gray">
            {result.description}
          </p>
        )}
      </div>
    </Link>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 px-6 py-16 text-center">
      <h2 className="text-xl font-semibold text-slate-900">{message}</h2>
      <p className="mt-2 text-sm font-medium text-slate-500">
        Try another keyword or browse from the navigation menu.
      </p>
    </div>
  )
}

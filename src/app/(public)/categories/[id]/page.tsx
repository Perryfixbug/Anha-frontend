'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Product } from '@/types'
import { productModel } from '@/services/models/productModel'
import { CategoryHero } from '@/components/Category/CategoryHero'
import { CategoryToolbar } from '@/components/Category/CategoryToolbar'
import { CategoryFilter } from '@/components/Category/CategoryFilter'
import { CategoryGrid } from '@/components/Category/CategoryGrid'
import {
  CategoryExplore,
  CategoryExploreItem,
} from '@/components/CategoryExplore/CategoryExplore'

const PAGE_SIZE = 8
const MAX_FILTER_PRICE = 100_000_000

function getFirstImageUrl(product: Product): string | null {
  if (product.images?.length) {
    const sorted = [...product.images].sort(
      (a, b) => (a.order || 0) - (b.order || 0),
    )
    return sorted[0]?.image_url || null
  }
  return product.image_url || null
}

export default function CategoryListPage() {
  const params = useParams()
  const id = decodeURIComponent(params?.id as string)

  const [productsRaw, setProductsRaw] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>(
    'default',
  )
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const [showFilter, setShowFilter] = useState(true)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [priceOpen, setPriceOpen] = useState(false)

  // filter đã áp dụng
  const [inStockOnly, setInStockOnly] = useState(false)
  const [outOfStockOnly, setOutOfStockOnly] = useState(false)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  // filter draft (UI)
  const [draftInStockOnly, setDraftInStockOnly] = useState(false)
  const [draftOutOfStockOnly, setDraftOutOfStockOnly] = useState(false)
  const [draftMinPrice, setDraftMinPrice] = useState('')
  const [draftMaxPrice, setDraftMaxPrice] = useState('')

  const products = useMemo(() => {
    let list = productsRaw

    // Availability
    if (inStockOnly && !outOfStockOnly) {
      list = list.filter((p) => (p.quantity ?? 0) > 0)
    }
    if (outOfStockOnly && !inStockOnly) {
      list = list.filter((p) => (p.quantity ?? 0) === 0)
    }

    // Price (theo giá đã giảm)
    const parsePrice = (value: string) => {
      if (!value || value.trim() === '') return undefined
      const num = Number(value)
      return Number.isNaN(num) ? undefined : num
    }
    const min = parsePrice(minPrice)
    const max = parsePrice(maxPrice)
    const getDiscounted = (p: Product) => {
      const base = Number(p.origin_price) || 0
      const sales = Number((p as any).sales) || 0
      return sales > 0 ? base * (1 - sales / 100) : base
    }

    if (min !== undefined) list = list.filter((p) => getDiscounted(p) >= min)
    if (max !== undefined) list = list.filter((p) => getDiscounted(p) <= max)

    // Sort
    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => (Number(a.origin_price) || 0) - (Number(b.origin_price) || 0),
      )
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => (Number(b.origin_price) || 0) - (Number(a.origin_price) || 0),
      )
    }
    return list
  }, [productsRaw, inStockOnly, outOfStockOnly, minPrice, maxPrice, sortBy])

  const [inStockCount, outOfStockCount] = useMemo(() => {
    const base = productsRaw
    const inStock = base.filter((p) => (p.quantity ?? 0) > 0).length
    const outOfStock = base.filter((p) => (p.quantity ?? 0) === 0).length
    return [inStock, outOfStock]
  }, [productsRaw])

  const paginatedProducts = useMemo(
    () => products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [products, page],
  )

  useEffect(() => {
    if (!id) return

    const load = async () => {
      try {
        setLoading(true)
        setError(null)

        // 1. Sản phẩm theo category hiện tại
        const [catData, catErr] = await productModel.getAll({
          limit: 100,
          category: id,
          sortBy: 'id',
          order: 'DESC',
        } as any)

        if (catErr) {
          setError((catErr as any).message || 'Failed to load products')
          setProductsRaw([])
        } else if (catData) {
          const list = Array.isArray(catData)
            ? (catData as Product[])
            : ((catData as any).data as Product[]) ??
              ((catData as any).items as Product[]) ??
              []
          setProductsRaw(list || [])
        } else {
          setProductsRaw([])
        }

        // 2. Toàn bộ sản phẩm để build other categories
        const [allData] = await productModel.getAll({
          limit: 200,
          sortBy: 'id',
          order: 'DESC',
        } as any)

        if (allData) {
          const allList = Array.isArray(allData)
            ? (allData as Product[])
            : ((allData as any).data as Product[]) ??
              ((allData as any).items as Product[]) ??
              []
          setAllProducts(allList || [])
        } else {
          setAllProducts([])
        }
      } catch {
        setError('Failed to load products')
        setProductsRaw([])
        setAllProducts([])
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  useEffect(() => {
    setPage(1)
  }, [sortBy, inStockOnly, outOfStockOnly, minPrice, maxPrice])

  const firstProduct = productsRaw[0] || null
  const bannerImage = firstProduct ? getFirstImageUrl(firstProduct) : null
  const bannerImageSrc = bannerImage || '/placeholder.jpg'

  // Logic cho Explore Other Categories (giữ ở trang chính)
  const exploreItems: CategoryExploreItem[] = useMemo(() => {
    const items: CategoryExploreItem[] = []

    // Current category
    items.push({
      name: id,
      image: bannerImageSrc,
      href: `/categories/${encodeURIComponent(id)}`,
      isCurrent: true,
    })

    // Other categories (random)
    const others = Array.from(
      new Map(
        allProducts
          .filter((p) => p.category?.name && p.category.name !== id)
          .map((p) => [p.category!.name, p]),
      ).values(),
    )
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)

    others.forEach((p) => {
      const catName = p.category!.name
      const img = getFirstImageUrl(p) || bannerImageSrc
      items.push({
        name: catName,
        image: img,
        href: `/categories/${encodeURIComponent(catName)}`,
        isCurrent: false,
      })
    })

    return items
  }, [allProducts, bannerImageSrc, id])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-brand-dark font-medium">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-red-500 font-medium">{error}</p>
        <Link className="text-brand-mint underline" href="/products">
          Back to products
        </Link>
      </div>
    )
  }

  const minPriceDisplay = minPrice
    ? Number(minPrice).toLocaleString('vi-VN')
    : '0'
  const maxPriceDisplay = maxPrice
    ? Number(maxPrice).toLocaleString('vi-VN')
    : MAX_FILTER_PRICE.toLocaleString('vi-VN')

  return (
    <div className="bg-[#FCF8F3] min-h-screen">
      <CategoryHero bannerImageSrc={bannerImageSrc} id={id} />

      <CategoryToolbar
        showFilter={showFilter}
        sortBy={sortBy}
        viewMode={viewMode}
        onChangeSort={(value) => setSortBy(value)}
        onChangeViewMode={(mode) => setViewMode(mode)}
        onToggleFilter={() => setShowFilter((v) => !v)}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex gap-8 items-start">
          <CategoryFilter
            availabilityOpen={availabilityOpen}
            draftInStockOnly={draftInStockOnly}
            draftMaxPrice={draftMaxPrice}
            draftMinPrice={draftMinPrice}
            draftOutOfStockOnly={draftOutOfStockOnly}
            inStockCount={inStockCount}
            maxFilterPrice={MAX_FILTER_PRICE}
            maxPriceDisplay={maxPriceDisplay}
            minPriceDisplay={minPriceDisplay}
            outOfStockCount={outOfStockCount}
            priceOpen={priceOpen}
            showFilter={showFilter}
            onApply={() => {
              setInStockOnly(draftInStockOnly)
              setOutOfStockOnly(draftOutOfStockOnly)
              setMinPrice(draftMinPrice)
              setMaxPrice(draftMaxPrice)
              setPage(1)
            }}
            onChangeDraftInStock={(value) => setDraftInStockOnly(value)}
            onChangeDraftMaxPrice={(value) => setDraftMaxPrice(value)}
            onChangeDraftMinPrice={(value) => setDraftMinPrice(value)}
            onChangeDraftOutOfStock={(value) => setDraftOutOfStockOnly(value)}
            onToggleAvailability={() => setAvailabilityOpen((v) => !v)}
            onTogglePrice={() => setPriceOpen((v) => !v)}
          />

          <div className="flex-1">
            <CategoryGrid
              products={paginatedProducts}
              showFilter={showFilter}
            />
          </div>
        </div>
      </section>

      <CategoryExplore items={exploreItems} />
    </div>
  )
}

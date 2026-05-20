'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Product } from '@/types'
import { productModel } from '@/services/models/productModel'
import { categoryModel } from '@/services/models/categoryModel'
import { CategoryHero } from '@/components/Category/CategoryHero'
import { CategoryToolbar } from '@/components/Category/CategoryToolbar'
import { CategoryFilter } from '@/components/Category/CategoryFilter'
import { CategoryGrid } from '@/components/Category/CategoryGrid'
import {
  CategoryExplore,
  CategoryExploreItem,
} from '@/components/CategoryExplore/CategoryExplore'
import { Pagination } from '@/components/Pagination/Pagination'

const PAGE_SIZE = 8
const MAX_FILTER_PRICE = 100_000_000

const ROOM_TYPE_LABELS: Record<string, string> = {
  living_room: 'Living Room',
  bedroom: 'Bedroom',
  dining_room: 'Dining Room',
  home_office: 'Home Office',
}

const normalizeRoomType = (value: string) => {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '_')
  return ROOM_TYPE_LABELS[normalized] ? normalized : null
}

const roomTypePath = (roomType: string) =>
  `/categories/${encodeURIComponent(roomType)}`

const STATIC_CATEGORY_THUMBNAILS: Record<string, string> = {
  sofa: 'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/sofa.jpg',
  'coffee table':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/coffee-table.jpg',
  'coffee-table':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/coffee-table.jpg',
  'tv stand':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/tv-stand.jpg',
  'tv-stand':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/tv-stand.jpg',
  armchair:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/armchair.jpg',
  bookshelf:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/bookshelf.jpg',
  bed: 'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/bed.jpg',
  wardrobe:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/wardrobe.jpg',
  nightstand:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/nightstand.jpg',
  dresser:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dresser.jpg',
  mattress:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/mattress.jpg',
  'dining table':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dining-table.jpg',
  'dining-table':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dining-table.jpg',
  'dining chair':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dining-chair.jpg',
  'dining-chair':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dining-chair.jpg',
  sideboard:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/sideboard.jpg',
  'bar stool':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/bar-stool.jpg',
  'bar-stool':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/bar-stool.jpg',
  'dinnerware cabinet':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dinnerware-cabinet.jpg',
  'dinnerware-cabinet':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dinnerware-cabinet.jpg',
  desk: 'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/desk.jpg',
  'office chair':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/office-chair.jpg',
  'office-chair':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/office-chair.jpg',
  'storage cabinet':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/storage-cabinet.jpg',
  'storage-cabinet':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/storage-cabinet.jpg',
  'office bookshelf':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/office-bookshelf.jpg',
  'office-bookshelf':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/office-bookshelf.jpg',
  'desk lamp':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/desk-lamp.jpg',
  'desk-lamp':
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/desk-lamp.jpg',
  living_room:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/sofa.jpg',
  bedroom:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/bed.jpg',
  dining_room:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/dining-table.jpg',
  home_office:
    'https://res.cloudinary.com/djzmxvnvw/image/upload/w_960,c_fill,g_auto,f_auto,q_auto/v1779203739/desk.jpg',
}

function getStaticCategoryThumbnail(value: string): string | null {
  return STATIC_CATEGORY_THUMBNAILS[value.trim().toLowerCase()] || null
}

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
  const roomType = normalizeRoomType(id)
  const pageTitle = roomType ? ROOM_TYPE_LABELS[roomType] : id

  const [productsRaw, setProductsRaw] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [categoryData, setCategoryData] = useState<any>(null)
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
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE))

  useEffect(() => {
    if (!id) return

    const load = async () => {
      try {
        setLoading(true)
        setError(null)

        if (roomType) {
          setCategoryData(null)
        } else {
          const [catInfo] = await categoryModel.getOne(id)
          setCategoryData(catInfo)
        }

        // 1. Sản phẩm theo category hiện tại hoặc room type cha
        const [catData, catErr] = await productModel.getAll({
          limit: 100,
          category: roomType ? undefined : id,
          room_type: roomType || undefined,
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
  }, [id, roomType])

  useEffect(() => {
    setPage(1)
  }, [productsRaw, sortBy, inStockOnly, outOfStockOnly, minPrice, maxPrice])

  const firstProduct = productsRaw[0] || null
  const bannerImage =
    categoryData?.thumbnail_url ||
    (roomType ? getStaticCategoryThumbnail(roomType) : null) ||
    getStaticCategoryThumbnail(id) ||
    firstProduct?.category?.thumbnail_url ||
    (firstProduct ? getFirstImageUrl(firstProduct) : null)
  const bannerImageSrc = bannerImage || '/placeholder.jpg'

  // Logic cho Explore Other Categories (giữ ở trang chính)
  const exploreItems: CategoryExploreItem[] = useMemo(() => {
    const items: CategoryExploreItem[] = []

    // Current category
    items.push({
      name: pageTitle,
      image: bannerImageSrc,
      href: roomType
        ? roomTypePath(roomType)
        : `/categories/${encodeURIComponent(id)}`,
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
      const img =
        p.category?.thumbnail_url || getFirstImageUrl(p) || bannerImageSrc
      items.push({
        name: catName,
        image: img,
        href: `/categories/${encodeURIComponent(catName)}`,
        isCurrent: false,
      })
    })

    return items
  }, [allProducts, bannerImageSrc, id, pageTitle, roomType])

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
      <CategoryHero bannerImageSrc={bannerImageSrc} id={pageTitle} />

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
            {loading ? (
              <div className="min-h-[24rem] flex items-center justify-center rounded-sm bg-white/60 border border-black/5">
                <p className="text-brand-dark font-medium">
                  Loading products...
                </p>
              </div>
            ) : (
              <>
                <CategoryGrid
                  products={paginatedProducts}
                  showFilter={showFilter}
                />
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </section>

      <CategoryExplore items={exploreItems} />
    </div>
  )
}

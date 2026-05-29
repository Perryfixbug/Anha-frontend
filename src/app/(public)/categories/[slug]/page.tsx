'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Category, PaginationData, Product } from '@/types'
import { categoryModel } from '@/services/models/categoryModel'
import { productModel } from '@/services/models/productModel'
import { Spinner } from '@/components/Loader'
import { CategoryHero } from '@/components/Category/CategoryHero'
import { CategoryToolbar } from '@/components/Category/CategoryToolbar'
import { CategoryFilter } from '@/components/Category/CategoryFilter'
import { CategoryGrid } from '@/components/Category/CategoryGrid'
import { Pagination } from '@/components/Pagination'
import { toast } from 'react-hot-toast'
import { formatPrice } from '@/utils/format-price'
import { normalizePaginationData } from '@/utils/pagination-response'

const PAGE_SIZE_SHOW_FILTER = 9
const PAGE_SIZE_NO_FILTER = 12
const MAX_FILTER_PRICE = 100_000_000

const ROOM_CATEGORY_BY_SLUG: Record<
  string,
  Pick<Category, 'name' | 'room_type' | 'slug' | 'thumbnail_url'>
> = {
  bedroom: {
    name: 'Bedroom',
    room_type: 'bedroom',
    slug: 'bedroom',
    thumbnail_url:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540786/bedroom_qiowzy.png',
  },
  'living-room': {
    name: 'Living Room',
    room_type: 'living_room',
    slug: 'living-room',
    thumbnail_url:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540960/5-east-chestnut-hill-living-room-overall-best-philadelphia-decorator-for-the-main-line-glenna-stone-interior-design-640x452_hopiza.jpg',
  },
  living_room: {
    name: 'Living Room',
    room_type: 'living_room',
    slug: 'living_room',
    thumbnail_url:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540960/5-east-chestnut-hill-living-room-overall-best-philadelphia-decorator-for-the-main-line-glenna-stone-interior-design-640x452_hopiza.jpg',
  },
  'dining-room': {
    name: 'Dining Room',
    room_type: 'dining_room',
    slug: 'dining-room',
  },
  dining_room: {
    name: 'Dining Room',
    room_type: 'dining_room',
    slug: 'dining_room',
  },
  'home-office': {
    name: 'Home Office',
    room_type: 'home_office',
    slug: 'home-office',
  },
  home_office: {
    name: 'Home Office',
    room_type: 'home_office',
    slug: 'home_office',
  },
}

export default function CategoryListPage() {
  const params = useParams()
  const slug = decodeURIComponent(params?.slug as string)

  const [category, setCategory] = useState<Category | null | undefined>(
    undefined,
  )
  const [paginatedProducts, setPaginatedProducts] =
    useState<PaginationData<Product>>()
  const [loading, setLoading] = useState(true)

  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState<'id' | 'origin_price'>('id')
  const [orderBy, setOrderBy] = useState<'ASC' | 'DESC'>('ASC')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilter, setShowFilter] = useState(true)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [priceOpen, setPriceOpen] = useState(false)

  const [inStockOnly, setInStockOnly] = useState<boolean | null>(null)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const [draftInStockOnly, setDraftInStockOnly] = useState<boolean>(false)
  const [draftMinPrice, setDraftMinPrice] = useState('')
  const [draftMaxPrice, setDraftMaxPrice] = useState('')

  useEffect(() => {
    if (!slug) return
    const roomCategory = ROOM_CATEGORY_BY_SLUG[slug]

    if (roomCategory) {
      setCategory({
        display: true,
        id: roomCategory.slug,
        ...roomCategory,
      })
      return
    }

    categoryModel.getOne(slug).then(([cat]) => {
      setCategory(cat)
    })
  }, [slug])

  useEffect(() => {
    if (!category) return
    async function fetchProductsByCategory() {
      setLoading(true)

      const [res, err] = await productModel.getAll({
        page,
        limit: showFilter ? PAGE_SIZE_SHOW_FILTER : PAGE_SIZE_NO_FILTER,
        category: ROOM_CATEGORY_BY_SLUG[slug] ? undefined : category?.name,
        room_type: ROOM_CATEGORY_BY_SLUG[slug]?.room_type,
        sortBy,
        order: orderBy,
        minPrice,
        maxPrice,
        isInstock: inStockOnly,
      })

      if (err) {
        toast.error('Failed to fetch products')
        setPaginatedProducts(
          normalizePaginationData<Product>([], {
            page,
            limit: showFilter ? PAGE_SIZE_SHOW_FILTER : PAGE_SIZE_NO_FILTER,
          }),
        )
      } else {
        setPaginatedProducts(
          normalizePaginationData<Product>(res, {
            page,
            limit: showFilter ? PAGE_SIZE_SHOW_FILTER : PAGE_SIZE_NO_FILTER,
          }),
        )
      }

      setLoading(false)
    }
    fetchProductsByCategory()
  }, [
    category,
    slug,
    page,
    sortBy,
    orderBy,
    minPrice,
    maxPrice,
    inStockOnly,
    showFilter,
  ])

  useEffect(() => {
    setPage(1)
  }, [orderBy, sortBy, inStockOnly, minPrice, maxPrice])

  return (
    <div className="bg-[#FCF8F3] min-h-screen">
      <CategoryHero
        bannerImageSrc={category?.thumbnail_url || '/placeholder.webp'}
        name={category?.name || ''}
      />
      <CategoryToolbar
        orderBy={orderBy}
        showFilter={showFilter}
        sortBy={sortBy}
        viewMode={viewMode}
        onChangeOrder={setOrderBy}
        onChangeSort={setSortBy}
        onChangeViewMode={setViewMode}
        onToggleFilter={() => setShowFilter(!showFilter)}
      />
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-col items-stretch gap-4 md:flex-row md:items-start md:gap-8">
          <CategoryFilter
            availabilityOpen={availabilityOpen}
            draftInStockOnly={draftInStockOnly}
            draftMaxPrice={draftMaxPrice}
            draftMinPrice={draftMinPrice}
            maxFilterPrice={MAX_FILTER_PRICE}
            maxPriceDisplay={
              maxPrice ? formatPrice(Number(maxPrice)) : '100.000.000'
            }
            minPriceDisplay={minPrice ? formatPrice(Number(minPrice)) : '0'}
            priceOpen={priceOpen}
            showFilter={showFilter}
            onApply={() => {
              setInStockOnly(draftInStockOnly)
              setMinPrice(draftMinPrice)
              setMaxPrice(draftMaxPrice)
              setPage(1)
            }}
            onChangeDraftInStock={setDraftInStockOnly}
            onChangeDraftMaxPrice={setDraftMaxPrice}
            onChangeDraftMinPrice={setDraftMinPrice}
            onToggleAvailability={() => setAvailabilityOpen(!availabilityOpen)}
            onTogglePrice={() => setPriceOpen(!priceOpen)}
          />
          <div className="min-w-0 flex-1">
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60">
                  <Spinner size="lg" />
                </div>
              )}

              <CategoryGrid
                products={paginatedProducts?.data || []}
                showFilter={showFilter}
                viewMode={viewMode}
              />
            </div>

            <Pagination
              currentPage={page}
              totalPages={paginatedProducts?.meta.totalPages || 0}
              scrollToTop
              onPageChange={setPage}
            />
          </div>
        </div>
      </section>
      {/* <CategoryExplore items={exploreItems} /> */}
    </div>
  )
}

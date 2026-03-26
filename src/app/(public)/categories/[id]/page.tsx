'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Category, Product } from '@/types'
import { categoryModel } from '@/services/models/categoryModel'
import { productModel } from '@/services/models/productModel'
import { CategoryHero } from '@/components/Category/CategoryHero'
import { CategoryToolbar } from '@/components/Category/CategoryToolbar'
import { CategoryFilter } from '@/components/Category/CategoryFilter'
import { CategoryGrid } from '@/components/Category/CategoryGrid'
import { toSlug } from '@/utils/slugify'
import { capitalizeFirstLetter } from '@/utils/string'
import {
  CategoryExplore,
  CategoryExploreItem,
} from '@/components/CategoryExplore/CategoryExplore'
import { Pagination } from '@/components/Pagination'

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
  const slug = decodeURIComponent(params?.id as string)

  const [categoryName, setCategoryName] = useState<string>(slug)
  const [productsRaw, setProductsRaw] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [errorState, setErrorState] = useState<string | null>(null)

  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>(
    'default',
  )
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilter, setShowFilter] = useState(true)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [priceOpen, setPriceOpen] = useState(false)

  const [inStockOnly, setInStockOnly] = useState(false)
  const [outOfStockOnly, setOutOfStockOnly] = useState(false)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const [draftInStockOnly, setDraftInStockOnly] = useState(false)
  const [draftOutOfStockOnly, setDraftOutOfStockOnly] = useState(false)
  const [draftMinPrice, setDraftMinPrice] = useState('')
  const [draftMaxPrice, setDraftMaxPrice] = useState('')

  const products = useMemo(() => {
    let list = [...productsRaw]
    if (inStockOnly && !outOfStockOnly)
      list = list.filter((p) => (p.quantity ?? 0) > 0)
    if (outOfStockOnly && !inStockOnly)
      list = list.filter((p) => (p.quantity ?? 0) === 0)

    const parsePrice = (val: string) => {
      if (!val || val.trim() === '') return undefined
      const num = Number(val)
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

    if (sortBy === 'price-asc')
      return list.sort(
        (a, b) => (Number(a.origin_price) || 0) - (Number(b.origin_price) || 0),
      )
    if (sortBy === 'price-desc')
      return list.sort(
        (a, b) => (Number(b.origin_price) || 0) - (Number(a.origin_price) || 0),
      )
    return list
  }, [productsRaw, inStockOnly, outOfStockOnly, minPrice, maxPrice, sortBy])

  const [inStockCount, outOfStockCount] = useMemo(() => {
    const inStock = productsRaw.filter((p) => (p.quantity ?? 0) > 0).length
    const outOfStock = productsRaw.filter((p) => (p.quantity ?? 0) === 0).length
    return [inStock, outOfStock]
  }, [productsRaw])

  const paginatedProducts = useMemo(
    () => products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [products, page],
  )

  useEffect(() => {
    if (!slug) return

    const load = async () => {
      try {
        setLoading(true)
        setErrorState(null)

        // BƯỚC CHÍNH: Chỉ dùng API Category
        const [categoriesResponse] = await categoryModel.getAllNoPaginate()
        const categoriesData = (
          Array.isArray(categoriesResponse)
            ? categoriesResponse
            : (categoriesResponse as any)?.data ||
              (categoriesResponse as any)?.items ||
              []
        ) as Category[]

        const matched = categoriesData.find(
          (c: Category) => toSlug(c.name) === slug,
        )

        if (matched) {
          setCategoryName(matched.name)
          // Gọi API getOne(id) để lấy sản phẩm của đúng Category này
          const [catDetail, catErr] = await categoryModel.getOne(
            String(matched.id),
          )
          if (catErr) {
            setErrorState((catErr as any).message || 'Failed to load details')
          } else {
            setProductsRaw(catDetail?.products || [])
          }
        } else {
          // Nếu không tìm thấy category trùng với slug, hiện trống luôn, không load bừa sản phẩm khác
          setProductsRaw([])
          setCategoryName(slug)
        }

        // Tải thêm sản phẩm khác cho phần gợi ý
        const [allData] = await productModel.getAll({ limit: 100 } as any)
        if (allData) {
          const list = (
            Array.isArray(allData)
              ? allData
              : (allData as any).items || (allData as any).data || []
          ) as Product[]
          setAllProducts(list)
        }
      } catch (err: any) {
        setErrorState(err.message || 'Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [slug])

  useEffect(() => {
    setPage(1)
  }, [sortBy, inStockOnly, outOfStockOnly, minPrice, maxPrice])

  const bannerImageSrc = productsRaw[0]
    ? getFirstImageUrl(productsRaw[0]) || '/placeholder.jpg'
    : '/placeholder.jpg'

  const exploreItems: CategoryExploreItem[] = useMemo(() => {
    const items: CategoryExploreItem[] = []
    items.push({
      name: capitalizeFirstLetter(categoryName),
      image: bannerImageSrc,
      href: `/categories/${toSlug(categoryName)}`,
      isCurrent: true,
    })

    const others = Array.from(
      new Map(
        allProducts
          .filter((p) => p.category?.name && p.category.name !== categoryName)
          .map((p) => [p.category!.name, p]),
      ).values(),
    )
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)

    others.forEach((p) => {
      items.push({
        name: capitalizeFirstLetter(p.category!.name),
        image: getFirstImageUrl(p) || '/placeholder.jpg',
        href: `/categories/${toSlug(p.category!.name)}`,
        isCurrent: false,
      })
    })
    return items
  }, [allProducts, bannerImageSrc, categoryName])

  if (loading)
    return (
      <div className="min-h-[60vh] flex items-center justify-center font-medium animate-pulse">
        Loading...
      </div>
    )

  if (errorState)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-red-500">{errorState}</p>
        <Link className="text-brand-mint underline font-bold" href="/">
          Home
        </Link>
      </div>
    )

  return (
    <div className="bg-[#FCF8F3] min-h-screen">
      <CategoryHero bannerImageSrc={bannerImageSrc} id={categoryName} />
      <CategoryToolbar
        showFilter={showFilter}
        sortBy={sortBy}
        viewMode={viewMode}
        onChangeSort={setSortBy}
        onChangeViewMode={setViewMode}
        onToggleFilter={() => setShowFilter(!showFilter)}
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
            maxPriceDisplay={
              maxPrice
                ? Number(maxPrice).toLocaleString('vi-VN')
                : '100.000.000'
            }
            minPriceDisplay={
              minPrice ? Number(minPrice).toLocaleString('vi-VN') : '0'
            }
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
            onChangeDraftInStock={setDraftInStockOnly}
            onChangeDraftMaxPrice={setDraftMaxPrice}
            onChangeDraftMinPrice={setDraftMinPrice}
            onChangeDraftOutOfStock={setDraftOutOfStockOnly}
            onToggleAvailability={() => setAvailabilityOpen(!availabilityOpen)}
            onTogglePrice={() => setPriceOpen(!priceOpen)}
          />
          <div className="flex-1">
            <CategoryGrid
              products={paginatedProducts}
              showFilter={showFilter}
            />

            <Pagination
              currentPage={page}
              totalPages={Math.ceil(products.length / PAGE_SIZE)}
              scrollToTop
              onPageChange={setPage}
            />
          </div>
        </div>
      </section>
      <CategoryExplore items={exploreItems} />
    </div>
  )
}

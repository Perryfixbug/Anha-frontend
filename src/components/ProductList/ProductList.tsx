/* eslint-disable object-shorthand */
import { ProductCard } from '@/components/ProductCard'
import ProductGroupList from '@/components/ProductList/ProductGroupList'
import { ROUTES } from '@/constants/routes'
import { categoryModel } from '@/services/models/categoryModel'
import {
  HomeProductGroup,
  HomeProductSort,
  HomeProductSource,
  Product,
} from '@/types'
import { prettyString } from '@/utils/string'
import Link from 'next/link'

const MAX_PRODUCT_ITEMS_MOBILE = 4
const MAX_PRODUCT_ITEMS_DESKTOP = 8
const DISPLAY_CATEGORY = 8
const UNDER_10M = 10000000

interface ProductListProps {
  title?: string
  categories?: string[]
  groups?: HomeProductGroup[]
  products?: Product[]
  productSource?: HomeProductSource
  productRoomType?: string | null
  productSort?: HomeProductSort
}

export default async function ProductList({
  title,
  categories,
  groups,
  products,
  productSource = 'selected_categories',
  productRoomType,
  productSort = 'default',
}: ProductListProps) {
  if (groups?.length) {
    return <ProductGroupList groups={groups} title={title} />
  }

  if (products?.length) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {title && (
          <h2 className="text-3xl text-center md:text-4xl font-serif text-brand-dark mb-12">
            {title}
          </h2>
        )}

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
          {products
            .slice(0, MAX_PRODUCT_ITEMS_DESKTOP)
            .map((product, index) => (
              <div
                key={product.id}
                className={
                  index >= MAX_PRODUCT_ITEMS_MOBILE ? 'hidden lg:block' : ''
                }
              >
                <ProductCard product={product} />
              </div>
            ))}
        </div>

        {products.length > MAX_PRODUCT_ITEMS_MOBILE && (
          <div
            className={`mt-12 flex justify-center ${
              products.length <= MAX_PRODUCT_ITEMS_DESKTOP ? 'lg:hidden' : ''
            }`}
          >
            <Link
              className="border border-brand-mint bg-transparent px-10 py-3 text-[12px] uppercase tracking-[0.15em] text-brand-mint shadow-sm transition-all hover:bg-brand-mint hover:text-white active:scale-95 sm:px-12 sm:py-3.5 sm:text-[13px]"
              href={ROUTES.PRODUCTS}
            >
              Show More
            </Link>
          </div>
        )}
      </section>
    )
  }

  const effectiveSort =
    productSource === 'best_selling' && productSort === 'default'
      ? 'best_selling'
      : productSort

  const [categoryList, error] = await categoryModel.getAllNoPaginate({
    categories:
      productSource === 'selected_categories' ? categories : undefined,
    limit: DISPLAY_CATEGORY,
    room_type: productSource === 'room_type' ? productRoomType : undefined,
  })

  if (error) {
    return (
      <section className="text-center py-16 text-gray-400">
        Không thể tải danh mục.
      </section>
    )
  }

  if (!categoryList || categoryList.length === 0) {
    return null
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {title && (
        <h2 className="text-3xl text-center md:text-4xl font-serif text-brand-dark mb-12">
          {title}
        </h2>
      )}

      {/* CATEGORY */}
      <div className="space-y-20">
        {categoryList.map((category) => {
          const products = getVisibleProducts(
            category.products ?? [],
            productSource,
            effectiveSort,
          )

          if (products.length === 0) return null

          return (
            <div key={category.id}>
              {/* CATEGORY TITLE */}
              <div className="mb-8">
                <h3 className="text-2xl font-serif text-brand-dark">
                  {prettyString(category.name)}
                </h3>
              </div>

              {/* PRODUCT GRID */}
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
                {products
                  .slice(0, MAX_PRODUCT_ITEMS_DESKTOP)
                  .map((product, index) => (
                    <div
                      key={product.id}
                      className={
                        index >= MAX_PRODUCT_ITEMS_MOBILE
                          ? 'hidden lg:block'
                          : ''
                      }
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
              </div>

              {/* "Show More" Button */}
              {products.length > MAX_PRODUCT_ITEMS_MOBILE && (
                <div
                  className={`mt-12 flex justify-center sm:mt-16 ${
                    products.length <= MAX_PRODUCT_ITEMS_DESKTOP
                      ? 'lg:hidden'
                      : ''
                  }`}
                >
                  <Link
                    className="border border-brand-mint bg-transparent px-10 py-3 text-[12px] uppercase tracking-[0.15em] text-brand-mint shadow-sm transition-all hover:bg-brand-mint hover:text-white active:scale-95 sm:px-12 sm:py-3.5 sm:text-[13px]"
                    href={ROUTES.categoryDetail(category.slug)}
                  >
                    Show More
                  </Link>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function getVisibleProducts(
  products: Product[],
  productSource: HomeProductSource,
  productSort: HomeProductSort,
) {
  const filtered =
    productSource === 'under_10m'
      ? products.filter((product) => getRealPrice(product) <= UNDER_10M)
      : products

  return [...filtered].sort((a, b) => {
    switch (productSort) {
      case 'best_selling':
        return Number(b.purchase_count || 0) - Number(a.purchase_count || 0)
      case 'price_asc':
        return getRealPrice(a) - getRealPrice(b)
      case 'price_desc':
        return getRealPrice(b) - getRealPrice(a)
      case 'discount_desc':
        return Number(b.sales || 0) - Number(a.sales || 0)
      case 'rating_desc':
        return Number(b.rate || 0) - Number(a.rate || 0)
      case 'name_asc':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })
}

function getRealPrice(product: Product) {
  const originPrice = Number(product.origin_price || 0)
  const sale = Number(product.sales || 0)

  return product.real_price ?? originPrice * (1 - sale / 100)
}

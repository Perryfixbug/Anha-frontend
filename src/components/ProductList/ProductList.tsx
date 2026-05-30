/* eslint-disable object-shorthand */
import { ProductCard } from '@/components/ProductCard'
import CategoryList from '@/components/ProductList/CategoryList'
import ProductGroupList from '@/components/ProductList/ProductGroupList'
import { ROUTES } from '@/constants/routes'
import {
  HomeProductGroup,
  HomeProductSort,
  HomeProductSource,
  Product,
} from '@/types'
import Link from 'next/link'

const MAX_PRODUCT_ITEMS_MOBILE = 4
const MAX_PRODUCT_ITEMS_DESKTOP = 8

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
    return (
      <>
        <ProductGroupList groups={groups} title={title} />
        <CategoryList
          categories={categories}
          productSource={productSource}
          productRoomType={productRoomType}
          productSort={productSort}
        />
      </>
    )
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

  return (
    <CategoryList
      categories={categories}
      productSource={productSource}
      productRoomType={productRoomType}
      productSort={productSort}
    />
  )
}

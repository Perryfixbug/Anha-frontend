/* eslint-disable object-shorthand */
import { ProductCard } from '@/components/ProductCard'
import { ROUTES } from '@/constants/routes'
import { categoryModel } from '@/services/models/categoryModel'
import { prettyString } from '@/utils/string'
import Link from 'next/link'

const MAX_PRODUCT_ITEMS = 8
const DISPLAY_CATEGORY = 3

interface ProductListProps {
  title?: string
  categories?: string[]
}

export default async function ProductList({
  title,
  categories,
}: ProductListProps) {
  const [categoryList, error] = await categoryModel.getAllNoPaginate({
    categories: categories,
    limit: DISPLAY_CATEGORY,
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
          const products = category.products ?? []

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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {products.slice(0, MAX_PRODUCT_ITEMS).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* "Show More" Button */}
              {products.length > MAX_PRODUCT_ITEMS && (
                <div className="mt-16 flex justify-center">
                  <Link
                    className="px-12 py-3.5 border border-brand-mint text-brand-mint hover:bg-brand-mint hover:text-white 
                                transition-all uppercase tracking-[0.15em] text-[13px] active:scale-95 shadow-sm bg-transparent"
                    href={ROUTES.categoryDetail(category.name)}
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

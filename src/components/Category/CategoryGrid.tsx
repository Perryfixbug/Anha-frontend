import { Product } from '@/types'
import { ProductCard, ProductListItem } from '@/components/ProductCard'

interface CategoryGridProps {
  products: Product[]
  showFilter: boolean
  viewMode: 'grid' | 'list'
}

export function CategoryGrid({
  products,
  showFilter,
  viewMode,
}: CategoryGridProps) {
  if (products.length === 0) {
    return (
      <p className="text-center text-gray-500 font-medium py-16">
        No products in this category.
      </p>
    )
  }

  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {products.map((product) => (
          <ProductListItem key={product.id} product={product} />
        ))}
      </div>
    )
  }

  return (
    <div
      className={
        showFilter
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8'
      }
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

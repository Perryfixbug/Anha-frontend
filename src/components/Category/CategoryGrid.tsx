import { Product } from '@/types'
import { ProductCard } from '@/components/ProductCard'

interface CategoryGridProps {
  products: Product[]
  showFilter: boolean
}

export function CategoryGrid({ products, showFilter }: CategoryGridProps) {
  if (products.length === 0) {
    return (
      <p className="text-center text-gray-500 font-medium py-16">
        No products in this category.
      </p>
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

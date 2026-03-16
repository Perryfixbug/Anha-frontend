'use client'

import { Product } from '@/types'
import { ProductCard } from '@/components/ProductCard'

export default function SimilarProductsSection({
  products,
}: {
  products: Product[]
}) {
  if (!products.length) return null

  return (
    <section className="bg-[#FCFAF6] border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-10 py-16">
        <div className="flex flex-col items-start mb-12">
          <h2 className="text-3xl md:text-4xl font-serif text-gray-900 leading-none">
            Compare Similar Items
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.slice(0, 4).map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </div>
    </section>
  )
}

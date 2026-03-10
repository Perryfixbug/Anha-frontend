'use client'

import { Product } from '@/types'
import { ProductCard } from '@/components/ProductCard'

interface ProductListProps {
  products: Product[]
  title?: string
  categoryName?: string
}

export default function ProductList({
  products = [],
  title,
  categoryName,
}: ProductListProps) {
  // 1. Chặn lỗi nếu products không phải là mảng
  if (!Array.isArray(products) || products.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-400 font-medium">
        Không có sản phẩm nào để hiển thị.
      </section>
    )
  }

  // 2. Chỉ lấy tối đa 8 sản phẩm (2 hàng x 4 cột)
  const displayedProducts = products.slice(0, 8)

  return (
    /* Khối section không chứa bất kỳ class bg- nào, hoàn toàn trong suốt theo layout */
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Header gọn gàng, gióng lề trái */}
      <div className="flex flex-col items-start mb-12">
        {categoryName && (
          <span className="text-brand-mint font-bold tracking-[0.2em] uppercase text-[12px] mb-2">
            {categoryName}
          </span>
        )}
        <h2 className="text-3xl md:text-4xl font-serif text-brand-dark leading-none">
          {title || 'Comfort Seating'}
        </h2>
      </div>

      {/* Grid: 4 cột cố định trên Desktop, 2 trên Tablet */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {displayedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Nút "Show More" thông minh: Chỉ hiện khi thực tế còn hàng ẩn bên dưới (số lượng > 8) */}
      {products.length > 8 && (
        <div className="mt-16 flex justify-center">
          <button className="px-12 py-3.5 border border-brand-mint text-brand-mint font-bold hover:bg-brand-mint hover:text-white transition-all uppercase tracking-[0.15em] text-[13px] active:scale-95 shadow-sm bg-transparent">
            Show More
          </button>
        </div>
      )}
    </section>
  )
}

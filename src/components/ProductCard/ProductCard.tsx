'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Product } from '@/types'
import StarRating from '@/components/StarRating/StarRating'

interface ProductCardProps {
  product: Product & { rating?: number; reviews?: number }
}

export default function ProductCard({ product }: ProductCardProps) {
  // 1. Logic lấy 1 ảnh duy nhất từ mảng Gallery
  // JSON của bạn dùng trường "image_url" bên trong mảng images
  const displayImage =
    product.images && product.images.length > 0
      ? [...product.images].sort((a, b) => (a.order || 0) - (b.order || 0))[0]
          .image_url
      : product.image_url || '/placeholder.png'

  // 2. Chuyển đổi giá tiền (JSON trả về String "12900000.00")
  const price = Number(product.origin_price) || 0
  const sales = Number(product.sales) || 0
  const discountedPrice = sales > 0 ? price * (1 - sales / 100) : price

  const href = `/products/${encodeURIComponent(String(product.id))}`

  return (
    <Link
      className="group relative bg-[#F4F5F7] overflow-hidden flex flex-col h-full cursor-pointer"
      href={href}
    >
      {/* KHU VỰC ẢNH */}
      <div className="relative aspect-square w-full bg-gray-200">
        <Image
          alt={product.name}
          className="object-cover"
          sizes="(max-w-768px) 100vw, 25vw"
          src={displayImage}
          fill
        />

        {/* Badges */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          {sales > 0 && (
            <div className="bg-[#E97171] text-white rounded-full w-10 h-10 flex items-center justify-center text-[10px] font-bold">
              -{sales}%
            </div>
          )}
          {product.is_new && (
            <div className="bg-[#2EC1AC] text-white rounded-full w-10 h-10 flex items-center justify-center text-[10px] font-bold">
              New
            </div>
          )}
        </div>
      </div>

      {/* THÔNG TIN */}
      <div className="p-4 flex flex-col flex-grow">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
          {product.code}
        </span>
        <h3 className="text-md font-bold text-brand-dark line-clamp-1 mb-1">
          {product.name}
        </h3>
        <p className="text-gray-500 text-xs mb-3 italic">
          {product.material || 'Minimalist Design'}
        </p>

        <div className="mt-auto">
          <div className="flex items-center gap-3 mb-2.5">
            <p className="text-sm font-bold text-brand-dark">
              {discountedPrice.toLocaleString('vi-VN')} đ
            </p>
            {sales > 0 && (
              <p className="text-[11px] text-gray-400 line-through">
                {price.toLocaleString('vi-VN')} đ
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <StarRating rating={Number(product.rate) || 4.5} />
            <span className="text-[10px] text-gray-500 font-medium">
              ({product.reviews || 120})
            </span>
          </div>
        </div>
      </div>

      {/* OVERLAY HOVER */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30 flex flex-col items-center justify-center gap-3">
        <span className="w-[80%] bg-brand-mint text-white py-2.5 text-sm font-medium text-center rounded-sm hover:bg-brand-mint/90 transition-colors">
          View detail
        </span>
        <span className="w-[80%] bg-white text-brand-mint py-2.5 text-sm font-medium text-center rounded-sm hover:bg-gray-100 transition-colors">
          Add to cart
        </span>
      </div>
    </Link>
  )
}

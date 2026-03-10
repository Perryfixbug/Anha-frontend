'use client'

import Image from 'next/image'
import { Product } from '@/types'
// Giả sử file StarRating của bạn nằm trong thư mục components
import StarRating from '@/components/StarRating/StarRating'

interface ProductCardProps {
  product: Product & { rating?: number; reviews?: number }
}

export default function ProductCard({ product }: ProductCardProps) {
  // Logic kiểm tra giảm giá (sử dụng đúng trường sales và origin_price)
  const hasDiscount = product.sales !== undefined && product.sales > 0
  const discountedPrice = hasDiscount
    ? product.origin_price * (1 - product.sales! / 100)
    : product.origin_price

  // Giả lập dữ liệu đánh giá nếu truyền vào bị thiếu
  const rating = product.rating ?? 4.5
  const reviews = product.reviews ?? 167

  return (
    <div className="group relative bg-[#F4F5F7] transition-all overflow-hidden flex flex-col h-full cursor-pointer">
      {/* KHU VỰC ẢNH SẢN PHẨM (Không có hiệu ứng zoom khi hover) */}
      <div className="relative aspect-square w-full bg-gray-200 overflow-hidden">
        <Image
          alt={product.name}
          className="object-cover"
          src={product.image_url}
          fill
        />

        {/* Badges */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
          {hasDiscount && (
            <div className="w-10 h-10 rounded-full bg-[#E97171] text-white flex items-center justify-center text-[12px] font-bold">
              -{product.sales}%
            </div>
          )}
          {product.is_new && (
            <div className="w-10 h-10 rounded-full bg-[#2EC1AC] text-white flex items-center justify-center text-[12px] font-bold">
              New
            </div>
          )}
        </div>
      </div>

      {/* KHU VỰC THÔNG TIN */}
      <div className="p-4 flex flex-col flex-grow">
        <span className="text-[10px] text-gray-400 font-bold uppercase mb-1">
          {product.code}
        </span>
        <h3 className="text-lg font-bold text-brand-dark mb-1 line-clamp-1">
          {product.name}
        </h3>
        <p className="text-gray-500 text-xs mb-3 line-clamp-1 italic">
          {product.material || 'Modern Design'}
        </p>

        <div className="mt-auto">
          {/* GIÁ TIỀN: Thẳng hàng */}
          <div className="flex items-center gap-3 mb-2.5">
            <p className="text-md font-bold text-brand-dark">
              {discountedPrice.toLocaleString()} VNĐ
            </p>
            {hasDiscount && (
              <p className="text-xs text-gray-400 line-through">
                {product.origin_price.toLocaleString()} VNĐ
              </p>
            )}
          </div>

          {/* ĐÁNH GIÁ: Tái sử dụng component StarRating của bạn */}
          {/* Lưu ý: Bạn nhớ check xem StarRating của bạn đang nhận props tên là gì nhé (rating, value, hay score...) để truyền cho đúng */}
          <div className="flex items-center gap-2">
            <StarRating rating={rating} />
            <span className="text-xs text-gray-500 font-medium">
              ({reviews})
            </span>
          </div>
        </div>
      </div>

      {/* LỚP PHỦ HOVER (Che toàn bộ thẻ, 2 nút bấm lọt giữa ảnh) */}
      <div className="absolute inset-0 bg-[#3A3A3A]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30 flex flex-col">
        {/* Dùng aspect-square để ép 2 nút nằm đúng ở phần ảnh */}
        <div className="w-full aspect-square flex flex-col items-center justify-center gap-3">
          <button className="w-[75%] bg-brand-mint text-white px-6 py-3 font-bold hover:bg-brand-mint/90 transition-all shadow-lg pointer-events-auto">
            Buy now
          </button>
          <button className="w-[75%] bg-white text-brand-mint px-6 py-3 font-bold hover:bg-gray-50 transition-all shadow-lg pointer-events-auto">
            Add to cart
          </button>
        </div>
      </div>
    </div>
  )
}

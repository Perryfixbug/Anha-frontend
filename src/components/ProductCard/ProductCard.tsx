import Image from 'next/image'
import Link from 'next/link'
import { CartItemType, Product } from '@/types'
import StarRating from '@/components/StarRating/StarRating'
import { formatPrice } from '@/utils/format-price'
import { ROUTES } from '@/constants/routes'
import AddToCartButton from './AddToCartButton'

interface ProductCardProps {
  product: Product & { rating?: number; reviews?: number }
}

export default function ProductCard({ product }: ProductCardProps) {
  // 1. Logic lấy 1 ảnh duy nhất từ mảng Gallery
  const displayImage =
    product.image_url || product.images?.[0]?.image_url || '/placeholder.webp'

  return (
    <Link
      className="group relative bg-[#F4F5F7] overflow-hidden flex flex-col h-full cursor-pointer"
      href={ROUTES.productDetail(product.public_id)}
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
          {product.sales > 0 && (
            <div className="bg-[#E97171] text-white rounded-full w-10 h-10 flex items-center justify-center text-[10px] font-bold">
              -{product.sales}%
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
              {formatPrice(product.real_price || 0)}
            </p>
            {product.sales > 0 && (
              <p className="text-[11px] text-gray-400 line-through">
                {formatPrice(product.origin_price || 0)}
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
        <AddToCartButton
          buttonClass="
            w-[80%]
            bg-white
            text-brand-mint
            py-2.5
            text-sm
            rounded-sm
            hover:bg-gray-100
          "
          item={product}
          quantity={1}
          type={CartItemType.PRODUCT}
        />
      </div>
    </Link>
  )
}

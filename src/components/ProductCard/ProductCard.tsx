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
  const originPrice = Number(product.origin_price || 0)
  const salePercent = Number(product.sales || 0)
  const discountedPrice =
    Number(product.real_price || 0) ||
    (salePercent > 0 ? originPrice * (1 - salePercent / 100) : originPrice)

  return (
    <Link
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden bg-[#F4F5F7]"
      href={ROUTES.productDetail(product.public_id)}
    >
      {/* KHU VỰC ẢNH */}
      <div className="relative aspect-square w-full bg-gray-200">
        <Image
          alt={product.name}
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          src={displayImage}
          fill
        />

        {/* Badges */}
        <div className="absolute right-2 top-2 z-20 flex flex-col gap-2 sm:right-4 sm:top-4">
          {product.sales > 0 && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E97171] text-[9px] font-bold text-white sm:h-10 sm:w-10 sm:text-[10px]">
              -{product.sales}%
            </div>
          )}
          {product.is_new && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2EC1AC] text-[9px] font-bold text-white sm:h-10 sm:w-10 sm:text-[10px]">
              New
            </div>
          )}
        </div>
      </div>

      {/* THÔNG TIN */}
      <div className="flex flex-grow flex-col p-3 sm:p-4">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
          {product.code}
        </span>
        <h3 className="mb-1 line-clamp-2 text-sm font-bold leading-snug text-brand-dark sm:text-base">
          {product.name}
        </h3>
        <p className="mb-3 line-clamp-1 text-[11px] italic text-gray-500 sm:text-xs">
          {product.material || 'Minimalist Design'}
        </p>

        <div className="mt-auto">
          <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm font-bold text-brand-dark sm:text-base">
              {formatPrice(discountedPrice)}
            </p>
            {product.sales > 0 && (
              <p className="text-[11px] text-gray-400 line-through">
                {formatPrice(product.origin_price || 0)}
              </p>
            )}
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <StarRating rating={Number(product.rate) || 4.5} />
            <span className="text-[10px] text-gray-500 font-medium">
              ({product.reviews || 120})
            </span>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:hidden">
          <span className="w-full rounded-sm bg-brand-mint py-2.5 text-center text-sm font-medium text-white">
            View
          </span>
          <AddToCartButton
            buttonClass="
              w-full
              bg-white
              text-brand-mint
              border
              border-brand-mint
              py-2.5
              text-sm
              rounded-sm
            "
            item={product}
            quantity={1}
            type={CartItemType.PRODUCT}
          />
        </div>
      </div>

      {/* OVERLAY HOVER */}
      <div className="absolute inset-0 z-30 hidden flex-col items-center justify-center gap-3 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:flex">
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

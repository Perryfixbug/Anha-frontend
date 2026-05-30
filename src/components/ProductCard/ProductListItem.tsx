import Image from 'next/image'
import Link from 'next/link'

import StarRating from '@/components/StarRating/StarRating'
import { ROUTES } from '@/constants/routes'
import { CartItemType, Product } from '@/types'
import { formatPrice } from '@/utils/format-price'

import AddToCartButton from './AddToCartButton'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

interface ProductListItemProps {
  product: Product & { rating?: number; reviews?: number }
  compact?: boolean
}

const getProductImage = (product: Product) =>
  product.image_url || product.images?.[0]?.image_url || '/placeholder.webp'

const getProductSubtitle = (product: Product) =>
  product.material || product.description || 'Stylish furniture'

export default function ProductListItem({
  product,
  compact = false,
}: ProductListItemProps) {
  const detailHref = ROUTES.productDetail(product.public_id || product.id)
  const hasSale = Number(product.sales) > 0
  const rating = Number(product.rate || product.rating) || 4.5
  const reviews = Number(product.reviews) || 120

  return (
    <article className="relative rounded-md border border-slate-200 bg-white p-2.5 transition hover:border-brand-mint hover:shadow-sm sm:p-3">
      <div
        className={
          compact
            ? 'grid grid-cols-[84px_1fr_112px] items-center gap-3'
            : 'grid grid-cols-[92px_1fr] gap-3 sm:grid-cols-[128px_1fr_142px] sm:items-center'
        }
      >
        <Link
          className="relative block aspect-square overflow-hidden rounded-sm bg-slate-100"
          href={detailHref}
        >
          <Image
            alt={product.name}
            className="object-cover"
            sizes="(max-width: 640px) 112px, 180px"
            src={optimizeCloudinaryUrl(getProductImage(product))}
            fill
          />
          {hasSale && (
            <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#E97171] text-[10px] font-bold text-white">
              -{product.sales}%
            </span>
          )}
        </Link>

        <div className="min-w-0">
          <Link href={detailHref}>
            <h3 className="line-clamp-1 text-base font-black text-brand-dark">
              {product.name}
            </h3>
          </Link>
          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-400">
            {getProductSubtitle(product)}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm font-black text-brand-dark">
              {formatPrice(product.real_price || product.origin_price || 0)}
            </p>
            {hasSale && (
              <p className="text-xs font-medium text-slate-300 line-through">
                {formatPrice(product.origin_price || 0)}
              </p>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <StarRating rating={rating} />
            <span className="text-xs font-medium text-slate-500">
              ({reviews})
            </span>
          </div>
        </div>

        <div
          className={
            compact
              ? 'flex justify-end'
              : 'col-span-2 flex sm:col-span-1 sm:justify-end'
          }
        >
          <AddToCartButton
            buttonClass={
              compact
                ? 'w-28 rounded-sm bg-brand-mint px-3 py-2 text-xs font-medium text-white hover:bg-brand-mint/90'
                : 'w-full rounded-sm bg-brand-mint px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-mint/90 sm:w-32'
            }
            item={product}
            quantity={1}
            type={CartItemType.PRODUCT}
          />
        </div>
      </div>
    </article>
  )
}

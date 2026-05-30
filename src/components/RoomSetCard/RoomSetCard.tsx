import Link from 'next/link'
import { CartItemType } from '@/types'
import { RoomSet } from '@/types/model/roomset'
import { ROUTES } from '@/constants/routes'
import AddToCartButton from '@/components/ProductCard/AddToCartButton'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

function toSafeNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function getRoomCover(room: RoomSet): string {
  const sorted = [...(room.images || [])].sort(
    (a, b) => toSafeNumber(a.order) - toSafeNumber(b.order),
  )
  return sorted[0]?.image_url || '/placeholder.webp'
}

function getProductCover(product: any): string {
  const sorted = [...(product?.images || [])].sort(
    (a, b) => toSafeNumber(a?.order) - toSafeNumber(b?.order),
  )
  return sorted[0]?.image_url || product?.image_url || '/placeholder.webp'
}

function getIncludedProducts(room: RoomSet) {
  return (room.products || []).filter((item) => item?.product)
}

export default function RoomSetCard({ room }: { room: RoomSet }) {
  const cover = getRoomCover(room)
  const includedProducts = getIncludedProducts(room)

  return (
    <article className="mb-10 flex flex-col gap-6 pb-10 sm:mb-12 sm:gap-8 sm:pb-12 lg:mb-14 lg:grid lg:grid-cols-12 lg:pb-14">
      <Link
        className="relative w-full shrink-0 overflow-hidden bg-[#EDE8DF] aspect-[16/11] sm:aspect-[16/10] lg:col-span-8 lg:aspect-auto lg:h-full"
        href={ROUTES.roomDetail(room.public_id)}
      >
        <img
          alt={room.name}
          className="h-full w-full object-cover"
          src={optimizeCloudinaryUrl(cover)}
        />
      </Link>

      <div className="flex w-full flex-col lg:col-span-4">
        <Link
          className="mb-4 font-serif text-xl font-semibold leading-tight text-black hover:underline sm:text-2xl"
          href={ROUTES.roomDetail(room.public_id)}
        >
          {room.name}
        </Link>

        <p className="mb-6 line-clamp-4 text-justify text-sm leading-relaxed text-black sm:text-base">
          {room.description || 'No description'}
        </p>

        <div className="mb-4 flex items-center gap-3 sm:gap-4">
          <span className="text-lg font-semibold leading-relaxed text-[#3A3A3A] sm:text-xl">
            {toSafeNumber(room.origin_price).toLocaleString('vi-VN')}{' '}
            {room.currency || 'VND'}
          </span>
          <span className="text-sm leading-relaxed text-[#B0B0B0] line-through sm:text-base">
            {toSafeNumber(room.origin_price * 1.3).toLocaleString('vi-VN')}{' '}
            {room.currency || 'VND'}
          </span>
        </div>

        <div className="mb-8 flex items-center gap-2">
          <div className="text-lg tracking-widest text-[#F6E958] sm:text-xl">
            ★★★★★
          </div>
          <span className="text-sm leading-relaxed text-black sm:text-base">
            (167)
          </span>
        </div>

        <h4 className="mb-5 text-lg font-semibold leading-relaxed text-black sm:text-xl">
          What's Included
        </h4>

        <div className="mb-8 grid grid-cols-2 gap-x-4 gap-y-4 sm:mb-10 sm:gap-x-6 sm:gap-y-5">
          {includedProducts.slice(0, 4).map((item) => (
            <Link
              key={`${room.id}-${item.product_id}`}
              className="flex items-start gap-1.5 transition-opacity hover:opacity-80 sm:gap-2"
              href={
                item.product?.public_id
                  ? ROUTES.productDetail(item.product.public_id)
                  : ROUTES.PRODUCTS
              }
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden bg-gray-50 sm:h-16 sm:w-16">
                <img
                  alt={item.product?.name || 'Product'}
                  className="h-full w-full object-cover"
                  src={optimizeCloudinaryUrl(getProductCover(item.product))}
                />
              </div>
              <div className="flex flex-col">
                <span className="mb-1 line-clamp-2 text-xs leading-relaxed text-black underline">
                  {item.product?.name || 'Unknown product'}
                </span>
                <span className="text-xs leading-relaxed text-[#939393]">
                  Qty: {toSafeNumber(item.quantity, 1)}
                </span>
              </div>
            </Link>
          ))}

          {includedProducts.length === 0 && (
            <p className="col-span-2 text-[12px] text-[#939393]">
              No products assigned.
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-4">
          <Link
            className="flex w-full items-center justify-center bg-[#66C19D] py-2.5 text-sm leading-relaxed text-[#FDF4E8] transition-colors hover:bg-[#59AD8D] sm:py-3 sm:text-base"
            href={ROUTES.roomDetail(room.public_id)}
          >
            View detail
          </Link>

          <AddToCartButton
            buttonClass="
              w-full
              border
              border-brand-mint
              bg-[#FCF8F3]
              text-brand-mint
              py-2.5
              sm:py-3
              text-sm
              sm:text-base
              font-semibold
              rounded-sm
              hover:bg-brand-mint
              hover:text-white
            "
            item={room}
            quantity={1}
            type={CartItemType.ROOMSET}
          />
        </div>
      </div>
    </article>
  )
}

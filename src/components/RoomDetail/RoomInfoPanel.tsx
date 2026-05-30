'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ROUTES } from '@/constants/routes'
import { CartItemType } from '@/types'
import { RoomSet } from '@/types/model/roomset'
import BuyNowCheckoutDialog from '@/components/Checkout/BuyNowCheckoutDialog'
import AddToCartButton from '@/components/ProductCard/AddToCartButton'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

function toSafeNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function getProductCover(product: any): string {
  const sorted = [...(product?.images || [])].sort(
    (a, b) => toSafeNumber(a?.order) - toSafeNumber(b?.order),
  )
  return sorted[0]?.image_url || product?.image_url || '/placeholder.webp'
}

function formatPrice(
  value: string | number | undefined,
  discount?: number,
): { base: number; discounted: number } {
  const price = Number(value) || 0
  const sale = Number(discount) || 0
  const discounted = sale > 0 ? price * (1 - sale / 100) : price
  return { base: price, discounted }
}

export default function RoomInfoPanel({
  room,
  quantity,
  setQuantity,
}: {
  room: RoomSet
  quantity: number
  setQuantity: (updater: (q: number) => number) => void
}) {
  const [showAllIncluded, setShowAllIncluded] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const { base, discounted } = useMemo(
    () => formatPrice(room.origin_price, room.room_discount),
    [room.origin_price, room.room_discount],
  )

  const includedProducts = useMemo(
    () => (room.products || []).filter((item) => item?.product),
    [room.products],
  )
  const visibleIncludedProducts = showAllIncluded
    ? includedProducts
    : includedProducts.slice(0, 4)

  return (
    <div className="w-full flex flex-col gap-4 font-sans">
      <h1 className="text-4xl font-serif font-bold text-gray-900">
        {room.name}
      </h1>
      <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-400">
        {room.code}
      </p>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-bold">
          {Number(room.rate) || 4.8}
          <span className="text-xs">★</span>
        </span>
        <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded">
          {(room as any).reviewsCount ?? 128} reviews on our website
        </span>
      </div>

      <div className="flex items-baseline gap-3">
        <p className="text-2xl font-bold text-brand-dark">
          {discounted.toLocaleString('vi-VN')} {room.currency || 'VND'}
        </p>
        {discounted !== base && (
          <p className="text-sm text-gray-400 line-through">
            {base.toLocaleString('vi-VN')} {room.currency || 'VND'}
          </p>
        )}
        {Number(room.room_discount) > 0 && (
          <span className="text-xs font-bold text-[#E97171] bg-[#FDECEC] px-2 py-1 rounded-full">
            -{room.room_discount}% OFF
          </span>
        )}
      </div>

      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          What's Included
        </h3>
        {includedProducts.length === 0 ? (
          <p className="text-sm text-gray-500">
            No products assigned to this room yet.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {visibleIncludedProducts.map((item) => (
                <Link
                  key={`${room.id}-${item.product_id}`}
                  className="flex items-center gap-2 rounded-sm border border-black/5 bg-white/70 p-2 transition-opacity hover:opacity-80"
                  href={
                    item.product?.public_id
                      ? ROUTES.productDetail(item.product.public_id)
                      : ROUTES.PRODUCTS
                  }
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-gray-100">
                    <img
                      alt={item.product?.name || 'Product'}
                      className="w-full h-full object-cover"
                      src={optimizeCloudinaryUrl(getProductCover(item.product))}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-medium leading-tight text-gray-900 underline">
                      {item.product?.name || 'Unknown product'}
                    </p>
                    <p className="mt-1 text-sm text-gray-500 leading-tight">
                      Qty: {toSafeNumber(item.quantity, 1)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {includedProducts.length > 4 && (
              <button
                className="mt-3 text-sm font-semibold text-brand-mint hover:text-brand-mint/80"
                type="button"
                onClick={() => setShowAllIncluded((current) => !current)}
              >
                {showAllIncluded ? 'Show less' : 'See more'}
              </button>
            )}
          </>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-4 h-12">
          <div className="flex items-center border border-brand-mint bg-white rounded-md px-4 h-full w-32 justify-between">
            <button
              className="text-brand-mint hover:text-brand-mint/80 text-2xl leading-none font-medium pb-1"
              type="button"
              onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
            >
              -
            </button>
            <span className="font-medium text-brand-mint text-lg">
              {quantity}
            </span>
            <button
              className="text-brand-mint hover:text-brand-mint/80 text-2xl leading-none font-medium pb-1"
              type="button"
              onClick={() =>
                setQuantity((q) => (room.store && q >= room.store ? q : q + 1))
              }
            >
              +
            </button>
          </div>

          <AddToCartButton
            buttonClass="h-full flex-1 rounded-md border border-brand-mint bg-[#FCF8F3] px-6 text-base font-semibold text-brand-mint shadow-sm hover:bg-brand-mint hover:text-white"
            item={room}
            quantity={quantity}
            type={CartItemType.ROOMSET}
          />
        </div>

        <button
          className="w-full rounded-md bg-brand-mint py-4 font-semibold text-white shadow-sm transition hover:bg-brand-mint/90"
          type="button"
          onClick={() => setIsCheckoutOpen(true)}
        >
          Buy now
        </button>
      </div>

      <BuyNowCheckoutDialog
        item={room}
        itemType={CartItemType.ROOMSET}
        open={isCheckoutOpen}
        quantity={quantity}
        setQuantity={setQuantity}
        onOpenChange={setIsCheckoutOpen}
      />
    </div>
  )
}

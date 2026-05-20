'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { ROUTES } from '@/constants/routes'
import { RoomSet } from '@/types/model/roomset'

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
  const { base, discounted } = useMemo(
    () => formatPrice(room.origin_price, room.room_discount),
    [room.origin_price, room.room_discount],
  )

  const includedProducts = useMemo(
    () => (room.products || []).filter((item) => item?.product),
    [room.products],
  )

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
          <div className="flex flex-col gap-4">
            {includedProducts.slice(0, 4).map((item) => (
              <Link
                key={`${room.id}-${item.product_id}`}
                className="flex items-start gap-3 hover:opacity-80 transition-opacity"
                href={
                  item.product?.public_id
                    ? ROUTES.productDetail(item.product.public_id)
                    : ROUTES.PRODUCTS
                }
              >
                <div className="w-16 h-16 shrink-0 bg-gray-100 rounded overflow-hidden">
                  <img
                    alt={item.product?.name || 'Product'}
                    className="w-full h-full object-cover"
                    src={getProductCover(item.product)}
                  />
                </div>
                <div>
                  <p className="text-xl text-gray-900 underline line-clamp-2 leading-tight">
                    {item.product?.name || 'Unknown product'}
                  </p>
                  <p className="text-xl text-gray-500 leading-tight">
                    Qty: {toSafeNumber(item.quantity, 1)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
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

          <button
            className="flex-1 border border-brand-mint text-brand-mint font-medium rounded-md h-full flex items-center justify-center hover:bg-brand-mint/5 transition-colors"
            type="button"
          >
            Add to cart
          </button>
        </div>

        <button
          className="w-full bg-brand-mint text-white py-4 rounded font-semibold hover:bg-brand-mint/90 transition shadow-sm"
          type="button"
        >
          Buy now
        </button>
      </div>
    </div>
  )
}

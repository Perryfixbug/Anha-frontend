'use client'

import { useMemo , useState } from 'react'
import { CartItemType, Product } from '@/types'
import BuyNowCheckoutDialog from '@/components/Checkout/BuyNowCheckoutDialog'
import AddToCartButton from '../ProductCard/AddToCartButton'

function formatPrice(
  value: string | number | undefined,
  sales?: number,
): { base: number; discounted: number } {
  const price = Number(value) || 0
  const sale = Number(sales) || 0
  const discounted = sale > 0 ? price * (1 - sale / 100) : price
  return { base: price, discounted }
}

export default function ProductInfoPanel({
  product,
  quantity,
  setQuantity,
}: {
  product: Product
  quantity: number
  setQuantity: (updater: (q: number) => number) => void
}) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const { base, discounted } = useMemo(
    () => formatPrice(product.origin_price, product.sales),
    [product.origin_price, product.sales],
  )

  return (
    <div className="w-full flex flex-col gap-4 font-sans">
      <h1 className="text-4xl font-serif font-bold text-gray-900">
        {product.name}
      </h1>
      <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-400">
        {product.code}
      </p>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-bold">
          {Number(product.rate) || 4.8}
          <span className="text-xs">★</span>
        </span>
        <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded">
          {(product as any).reviewsCount ?? 128} reviews on our website
        </span>
      </div>

      <div className="flex items-baseline gap-3">
        <p className="text-2xl font-bold text-brand-dark">
          {discounted.toLocaleString('vi-VN')} đ
        </p>
        {discounted !== base && (
          <p className="text-sm text-gray-400 line-through">
            {base.toLocaleString('vi-VN')} đ
          </p>
        )}
        {Number(product.sales) > 0 && (
          <span className="text-xs font-bold text-[#E97171] bg-[#FDECEC] px-2 py-1 rounded-full">
            -{product.sales}% OFF
          </span>
        )}
      </div>

      <p className="text-[13px] text-gray-600">
        {product.material || 'Premium minimalist furniture for modern homes.'}
      </p>

      {/* Quantity + actions */}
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
                setQuantity((q) =>
                  product.quantity && q >= product.quantity ? q : q + 1,
                )
              }
            >
              +
            </button>
          </div>

          <AddToCartButton
            buttonClass="
              flex-1
              border
              border-brand-mint
              text-brand-mint
              rounded-md
              h-full
              hover:bg-brand-mint/5
            "
            item={product}
            quantity={quantity}
            type={CartItemType.PRODUCT}
          />
        </div>
        <p className="text-[11px] text-gray-500">
          {product.quantity && product.quantity > 0
            ? `In stock: ${product.quantity} items`
            : 'Out of stock'}
        </p>
        <button
          className="w-full rounded-md bg-brand-mint py-4 font-semibold text-white shadow-sm transition hover:bg-brand-mint/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!product.quantity || product.quantity <= 0}
          type="button"
          onClick={() => setIsCheckoutOpen(true)}
        >
          Buy now
        </button>
      </div>

      <BuyNowCheckoutDialog
        item={product}
        itemType={CartItemType.PRODUCT}
        open={isCheckoutOpen}
        quantity={quantity}
        setQuantity={setQuantity}
        onOpenChange={setIsCheckoutOpen}
      />
    </div>
  )
}

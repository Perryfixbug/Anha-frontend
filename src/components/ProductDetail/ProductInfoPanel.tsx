'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Product } from '@/types'
import { useAuthContext } from '@/context/auth'
import toast from 'react-hot-toast'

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
  const router = useRouter()
  const { isLogin } = useAuthContext()

  const { base, discounted } = useMemo(
    () => formatPrice(product.origin_price, product.sales),
    [product.origin_price, product.sales],
  )

  const handleAddToCart = () => {
    if (!isLogin) {
      toast.error('Vui lòng đăng nhập để thêm vào giỏ hàng')
      router.push('/login')
      return
    }
    // Logic thêm vào giỏ hàng sẽ được cập nhật sau
    toast.success('Đã thêm sản phẩm vào giỏ hàng')
  }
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

          <button
            className="flex-1 border border-brand-mint text-brand-mint font-medium rounded-md h-full flex items-center justify-center hover:bg-brand-mint/5 transition-colors"
            type="button"
            onClick={handleAddToCart}
          >
            Add to cart
          </button>
        </div>
        <p className="text-[11px] text-gray-500">
          {product.quantity && product.quantity > 0
            ? `In stock: ${product.quantity} items`
            : 'Out of stock'}
        </p>
      </div>
    </div>
  )
}

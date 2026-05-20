'use client'

import { useCart } from '@/context/cart'
import { cn } from '@/lib/utils'
import { CartItemType, Product, RoomSet } from '@/types'

interface ItemProps {
  item: Product | RoomSet
  type?: CartItemType
  quantity?: number
}

export default function AddToCartButton({
  item,
  quantity = 1,
  type = CartItemType.PRODUCT,
  buttonClass,
}: ItemProps & { buttonClass?: string }) {
  const { addToCart } = useCart()

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(item, quantity, type)
  }

  const baseClass =
    'font-medium transition-colors flex items-center justify-center'

  return (
    <button className={cn(baseClass, buttonClass)} onClick={handleAddToCart}>
      Add to cart
    </button>
  )
}

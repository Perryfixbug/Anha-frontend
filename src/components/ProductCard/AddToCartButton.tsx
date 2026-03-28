'use client'

import { useCart } from '@/context/cart'
import { cn } from '@/lib/utils'
import { Product } from '@/types'

interface ItemProps {
  product: Product
  quantity?: number
}

export default function AddToCartButton({
  product,
  quantity = 1,
  buttonClass,
}: ItemProps & { buttonClass?: string }) {
  const { addToCart } = useCart()

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product, quantity)
  }

  const baseClass =
    'font-medium transition-colors flex items-center justify-center'

  return (
    <button className={cn(baseClass, buttonClass)} onClick={handleAddToCart}>
      Add to cart
    </button>
  )
}

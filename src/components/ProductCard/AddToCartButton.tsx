"use client"

import { useCart } from "@/context/cart"

interface ItemProps {
  productId: string
  quantity?: number
}

export default function AddToCartButton({productId, quantity = 1}: ItemProps) {
  const { addToCart } = useCart()
  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(productId, quantity)
  }
  return (
    <button 
      className="w-[80%] bg-white text-brand-mint py-2.5 text-sm font-medium 
                  text-center rounded-sm hover:bg-gray-100 transition-colors"
      onClick={handleAddToCart}
    >
      Add to cart
    </button>
  )
}
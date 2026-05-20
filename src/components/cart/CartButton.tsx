'use client'

import { ROUTES } from '@/constants/routes'
import { useCart } from '@/context/cart'
import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'

export default function CartButton() {
  const { cartItems } = useCart()

  return (
    <Link
      className="hover:text-brand-mint transition-colors relative"
      href={ROUTES.CART}
    >
      <ShoppingCart className="w-5 h-5 stroke-[1.5px]" />
      {cartItems.length > 0 && (
        <span className="absolute -top-1.5 -right-2 bg-brand-mint text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full cursor-pointer">
          {cartItems.length}
        </span>
      )}
    </Link>
  )
}

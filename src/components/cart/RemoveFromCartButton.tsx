"use client"

import { useCart } from "@/context/cart"
import { Trash2 } from "lucide-react"

export function RemoveFromCartButton ({publicItemId}: {publicItemId: string}) {
  const { removeFromCart } = useCart()

  return(
    <button
      className="text-gray-500 hover:text-red-500 ml-auto"
      title="Remove from cart"
      onClick={() => removeFromCart(publicItemId)}
    >
      <Trash2 className="w-5 h-5" />
    </button>
  )
}
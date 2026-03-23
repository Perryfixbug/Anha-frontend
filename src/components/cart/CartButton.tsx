"use client"

import { ROUTES } from "@/constants/routes";
import { useCart } from "@/context/cart";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/dist/client/components/navigation";

export default function CartButton() {
  const { cartItems } = useCart();
  const { push } = useRouter();
  const handleToCartPage = () => {
    push(ROUTES.CART);
  }
  return (
    <button className="hover:text-brand-mint transition-colors relative" onClick={handleToCartPage}>
      <ShoppingCart className="w-5 h-5 stroke-[1.5px]" />
      {cartItems.length > 0 && (
        <span className="absolute -top-1.5 -right-2 bg-brand-mint text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full cursor-pointer">
          {cartItems.length}
        </span>
      )}
    </button>
  )
}

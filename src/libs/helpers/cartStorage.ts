import { cartModel } from '@/services/models/cartModel'
import { GuestCartItem } from '@/types'

const CART_KEY = 'cart'

export function getGuestCart(): GuestCartItem[] {
  try {
    const data = localStorage.getItem(CART_KEY)
    return data ? (JSON.parse(data) as GuestCartItem[]) : []
  } catch {
    return []
  }
}

export function saveGuestCart(items: GuestCartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
}

export function clearGuestCart() {
  localStorage.removeItem(CART_KEY)
}

export const mergeGuestCartToServer = async () => {
  const guestItems = getGuestCart()
  if (!guestItems.length) return

  await Promise.all(
    guestItems.map((item) =>
      cartModel.addItem({
        productId: item.product?.id,
        roomsetId: item.roomset?.id,
        quantity: item.quantity,
      }),
    ),
  )

  clearGuestCart()
}

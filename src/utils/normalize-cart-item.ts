import { CartItem, CartItemType } from '@/types'

export interface CartDisplayItem {
  id: string
  name: string
  description?: string | null
  originPrice: number
  discount: number
  discountedPrice: number
  images?: { image_url?: string }[]
  code?: string
  rating?: number
  reviews?: number
  roomType?: string
  products?: any[]
  isProduct: boolean
  isRoomSet: boolean
}

export function normalizeCartItem(item: CartItem): CartDisplayItem | null {
  if (item.type === CartItemType.PRODUCT && item.product) {
    const p = item.product
    const discount = p.sales || 0
    const originPrice = Number(p.origin_price || p.real_price || 0)
    const discountedPrice =
      Number(p.real_price || 0) || originPrice * (1 - discount / 100)
    let images = p.images || []

    if (!images.length && p.image_url) {
      images = [{ image_url: p.image_url } as any]
    }

    return {
      id: item.id,
      name: p.name,
      description: p.description,
      originPrice,
      discount,
      discountedPrice,
      images,
      code: p.code,
      rating: p.rate || 4.5,
      reviews: p.reviews,
      isProduct: true,
      isRoomSet: false,
    }
  }

  if (item.type === CartItemType.ROOMSET && item.roomset) {
    const r = item.roomset
    const discount = r.room_discount || 0
    const originPrice = Number(r.origin_price || 0)

    return {
      id: item.id,
      name: r.name,
      description: r.description || `${r.products?.length || 0} sản phẩm`,
      originPrice,
      discount,
      discountedPrice: originPrice * (1 - discount / 100),
      images: r.images || [],
      code: r.code,
      rating: r.rate || 4.5,
      roomType: r.room_type,
      products: r.products,
      isProduct: false,
      isRoomSet: true,
    }
  }

  return null
}

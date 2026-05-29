import { OrderProduct } from '@/types'

export function getOrderItemName(item: OrderProduct) {
  return item.product?.name || item.roomset?.name || 'Sản phẩm'
}

export function getOrderItemImage(item: OrderProduct) {
  return (
    item.product?.image_url ||
    item.product?.images?.[0]?.image_url ||
    item.roomset?.images?.[0]?.image_url ||
    '/placeholder.webp'
  )
}

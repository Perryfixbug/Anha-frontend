import { OrderProduct } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export function getOrderItemName(item: OrderProduct) {
  return item.product?.name || item.roomset?.name || 'Sản phẩm'
}

export function getOrderItemImage(item: OrderProduct) {
  const imageUrl =
    item.product?.image_url ||
    item.product?.images?.[0]?.image_url ||
    item.roomset?.images?.[0]?.image_url ||
    '/placeholder.webp'

  return optimizeCloudinaryUrl(imageUrl)
}

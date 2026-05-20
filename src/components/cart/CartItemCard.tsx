'use client'

import { CartItem } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { Checkbox } from '@/components/Checkbox'
import { Text } from '@/components/Text'
import { Heart } from 'lucide-react'
import Image from 'next/image'
import StarRating from '../StarRating/StarRating'
import UpdateQuantitySection from './UpdateQuantitySection'
import { RemoveFromCartButton } from './RemoveFromCartButton'

interface CartItemCardProps {
  item: CartItem
  isSelected: boolean
  onSelect: (id: string, selected: boolean) => void
  onSaveForLater?: (id: string) => void
}

export const CartItemCard = ({
  item,
  isSelected,
  onSelect,
  onSaveForLater,
}: CartItemCardProps) => {
  const { product, public_id, quantity, roomset } = item
  const name = product?.name || roomset?.name || 'Cart item'
  const description = product?.description || roomset?.description || ''
  const images = product?.images || roomset?.images || []
  const originalPrice = product?.origin_price || roomset?.origin_price || 0
  const discount = product?.sales || roomset?.room_discount || 0
  const discountedPrice = originalPrice * (1 - discount / 100)
  const rating = Number(product?.rate || roomset?.rate) || 4.5

  return (
    <div className="p-4 mb-4 bg-white">
      <div className="flex gap-4">
        {/* Checkbox */}
        <div className="flex items-start pt-2">
          <Checkbox
            checked={isSelected}
            onChange={(e) => onSelect(item.id, e.currentTarget.checked)}
          />
        </div>

        {/* Product Image */}
        <div className="relative size-40 flex-shrink-0 rounded-lg overflow-hidden">
          {images.length > 0 ? (
            <Image
              alt={name}
              className="object-cover"
              src={images?.[0]?.image_url || '/placeholder.jpg'}
              fill
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No image
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex-1">
          {/* Info */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">{name}</h3>
            <h1 className="text-gray-500 text-sm">{description}</h1>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-2">
            <Text className="text-lg font-bold text-brand-mint">
              {formatPrice(discountedPrice)}
            </Text>
            {discount > 0 && (
              <Text className="text-sm text-gray-500 line-through">
                {formatPrice(originalPrice)}
              </Text>
            )}
          </div>

          {/* Star rating */}
          <div className="flex items-center gap-2">
            <StarRating rating={rating} />
            <span className="text-gray-500 text-xs font-light">
              ({product?.reviews || 120})
            </span>
          </div>

          <div className="flex gap-2 mt-1">
            <h1 className="font-bold text-sm">Delivery fee:</h1>
            <span className="text-sm text-gray-500">{formatPrice(50000)}</span>
          </div>

          {/* Quantity and Actions */}
          <div className="flex items-center gap-4 mt-3">
            <UpdateQuantitySection
              publicItemId={public_id}
              quantity={quantity}
            />

            {/* Save for Later */}
            {onSaveForLater && (
              <button
                className="text-mint-600 text-sm hover:underline flex items-center gap-1"
                onClick={() => onSaveForLater(item.id)}
              >
                <Heart className="w-4 h-4" />
                Save for Later
              </button>
            )}

            <RemoveFromCartButton publicItemId={item.public_id} />
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { CartItem } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { Checkbox } from '@/components/Checkbox'
import { Text } from '@/components/Text'
import Image from 'next/image'
import { normalizeCartItem } from '@/utils/normalize-cart-item'
import { prettyString } from '@/utils/string'
import StarRating from '../StarRating/StarRating'
import UpdateQuantitySection from './UpdateQuantitySection'
import { RemoveFromCartButton } from './RemoveFromCartButton'

interface CartItemCardProps {
  item: CartItem
  isSelected: boolean
  onSelect: (id: string, selected: boolean) => void
}

export const CartItemCard = ({
  item,
  isSelected,
  onSelect,
}: CartItemCardProps) => {
  const display = normalizeCartItem(item)

  if (!display) return null

  const {
    name: itemName,
    description: itemDescription,
    originPrice,
    discount,
    discountedPrice,
    images,
    code: itemCode,
    rating,
    reviews,
    roomType,
    isProduct,
    isRoomSet,
  } = display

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

        {/* Item Image */}
        <div className="relative size-40 flex-shrink-0 rounded-lg overflow-hidden">
          {images && images.length > 0 ? (
            <Image
              alt={itemName || 'Cart item image'}
              className="object-cover"
              src={images[0].image_url || '/placeholder.webp'}
              fill
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No image
            </div>
          )}
        </div>

        {/* Item Details */}
        <div className="flex-1">
          {/* Info */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900">{itemName}</h3>
              {isRoomSet && (
                <span className="text-xs bg-brand-mint/10 text-brand-mint px-2 py-0.5 rounded">
                  Room Set
                </span>
              )}
            </div>

            <p className="text-gray-500 text-sm">{itemDescription}</p>

            {itemCode && (
              <p className="text-gray-400 text-xs mt-1">Code: {itemCode}</p>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-2">
            <Text className="text-lg font-bold text-brand-mint">
              {formatPrice(discountedPrice)}
            </Text>

            {discount > 0 && (
              <>
                <Text className="text-sm text-gray-500 line-through">
                  {formatPrice(originPrice)}
                </Text>

                <span className="text-xs bg-rose-100 text-rose-600 px-2 py-0.5 rounded">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          {/* Rating - only for products */}
          {isProduct && (
            <div className="flex items-center gap-2 mb-2">
              <StarRating rating={Number(rating) || 4.5} />
              <span className="text-gray-500 text-xs font-light">
                ({reviews || 120})
              </span>
            </div>
          )}

          {/* Room type - only for roomsets */}
          {isRoomSet && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-600">
                Room Type:
              </span>
              <span className="text-sm text-gray-900 font-semibold">
                {prettyString(roomType || 'N/A')}
              </span>
            </div>
          )}

          {/* Roomset products */}
          {isRoomSet && display.products && display.products.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Products in Room:
              </p>

              <div className="space-y-2">
                {display.products.map((rp: any) => {
                  const { product } = rp

                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 text-sm"
                    >
                      {/* image */}
                      <div className="relative w-10 h-10 rounded overflow-hidden bg-gray-100">
                        {product?.images?.[0]?.image_url ? (
                          <Image
                            alt={product.name}
                            className="object-cover"
                            src={product.images[0].image_url}
                            fill
                          />
                        ) : null}
                      </div>

                      {/* name */}
                      <div className="flex-1">
                        <p className="text-gray-800 line-clamp-1">
                          {product.name}
                        </p>
                      </div>

                      {/* quantity */}
                      <span className="text-gray-500">x{rp.quantity}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="mt-4 flex items-center justify-between">
            <UpdateQuantitySection
              publicItemId={item.public_id || item.id}
              quantity={item.quantity}
            />

            <RemoveFromCartButton
              productName={itemName}
              publicItemId={item.public_id}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

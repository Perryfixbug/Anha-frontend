'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Text } from '@/components/Text'
import { useAddress } from '@/context/address-panel'
import { addressToString } from '@/utils/address-to-string'
import { formatPrice } from '@/utils/format-price'

interface OrderSummaryProps {
  itemsCount: number
  subtotal: number
  deliveryFee?: number
  estimatedTax?: number
  discountAmount?: number
  onCheckout: () => void
  onPromoCodeApply?: (code: string) => void
  isLoading?: boolean
  checkoutButtonText?: string
}

export const OrderSummary = ({
  itemsCount,
  subtotal,
  deliveryFee = 0,
  estimatedTax = 0,
  discountAmount = 0,
  onCheckout,
  onPromoCodeApply,
  isLoading = false,
  checkoutButtonText = 'Proceed To Checkout',
}: OrderSummaryProps) => {
  const [promoCode, setPromoCode] = useState('')
  const [isApplyingPromo, setIsApplyingPromo] = useState(false)
  const { openSelect, openAdd, deliveryTo } = useAddress()

  const total = subtotal + deliveryFee + estimatedTax - discountAmount

  const handlePromoApply = async () => {
    if (promoCode.trim() && onPromoCodeApply) {
      setIsApplyingPromo(true)
      try {
        await onPromoCodeApply(promoCode)
      } finally {
        setIsApplyingPromo(false)
      }
    }
  }

  return (
    <div className="p-6 sticky top-30 border bg-white">
      <h2 className="text-lg font-bold text-gray-900 mb-4">
        Order Summary ({itemsCount})
      </h2>

      <div className="space-y-2 pb-4 border-b border-gray-200">
        <div className="flex justify-between">
          <Text className="text-gray-600">Item Subtotal ({itemsCount})</Text>
          <Text className="font-medium text-gray-900">
            {formatPrice(subtotal)}
          </Text>
        </div>

        <div className="flex justify-between">
          <div className="flex gap-1 items-center">
            <Text className="text-gray-600">Deliver to:</Text>

            {deliveryTo ? (
              <button
                className="text-brand-mint flex gap-1 items-center justify-start hover:underline"
                type="button"
                onClick={openSelect}
              >
                <Text className="w-20 xl:w-36 truncate">
                  {addressToString(deliveryTo)}
                </Text>
                <ChevronDown size={20} />
              </button>
            ) : (
              <button
                className="text-brand-mint hover:underline"
                type="button"
                onClick={openAdd}
              >
                +Add delivery address
              </button>
            )}
          </div>

          <Text>{isLoading ? 'Calculating...' : formatPrice(deliveryFee)}</Text>
        </div>

        {estimatedTax > 0 && (
          <div className="flex justify-between">
            <Text className="text-gray-600">Tax</Text>
            <Text className="font-medium text-gray-900">
              {formatPrice(estimatedTax)}
            </Text>
          </div>
        )}

        {discountAmount > 0 && (
          <div className="flex justify-between">
            <Text className="text-brand-mint">Discount or Member Discount</Text>
            <Text className="font-medium text-brand-mint">
              -{formatPrice(discountAmount)}
            </Text>
          </div>
        )}

        {discountAmount > 0 && (
          <div className="flex justify-between pt-2 text-sm text-brand-mint">
            <Text>You are saving</Text>
            <Text className="font-semibold">{formatPrice(discountAmount)}</Text>
          </div>
        )}
      </div>

      <div className="flex justify-between py-4 border-b border-gray-200 mb-4">
        <Text className="text-lg font-bold text-gray-900">Total</Text>
        <Text className="text-xl font-bold text-gray-900">
          {formatPrice(Math.max(0, total))}
        </Text>
      </div>

      {onPromoCodeApply && (
        <div className="mb-4">
          <Text className="text-sm text-gray-600 mb-2">Add Promo Code</Text>
          <div className="flex gap-2">
            <Input
              className="text-sm"
              placeholder="Enter promo code"
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handlePromoApply()
                }
              }}
            />
            <Button
              appearance="secondary"
              disabled={!promoCode.trim()}
              loading={isApplyingPromo}
              size="sm"
              onClick={handlePromoApply}
            >
              Apply
            </Button>
          </div>
        </div>
      )}

      <Button
        className="!bg-brand-mint hover:!bg-brand-mintHover !text-white !font-light !rounded-full"
        disabled={isLoading}
        size="lg"
        fullWidth
        onClick={onCheckout}
      >
        {checkoutButtonText}
      </Button>
    </div>
  )
}

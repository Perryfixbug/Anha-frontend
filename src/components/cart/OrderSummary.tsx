"use client"

import { formatPrice } from "@/utils/format-price"
import { Button } from "@/components/Button"
import { Text } from "@/components/Text"
import { Input } from "@/components/Input"
import { useEffect, useState } from "react"
import { addressToString } from "@/libs/helpers/addressToString"
import { useAddress } from "@/context/address-panel"
import { ChevronDown } from "lucide-react"

interface OrderSummaryProps {
  itemsCount: number
  subtotal: number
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
  estimatedTax = 0,
  discountAmount = 0,
  onCheckout,
  onPromoCodeApply,
  isLoading = false,
  checkoutButtonText = "Proceed To Checkout",
}: OrderSummaryProps) => {
  const [promoCode, setPromoCode] = useState("")
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false)
  const { openSelect, openAdd, deliveryTo } = useAddress() 

  const total = subtotal + estimatedTax - discountAmount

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

  // Tính delivery fee khi đổi address
  useEffect(() => {
    if (!deliveryTo) return
    const mockDeliveryFee = 50000 //Sau làm order tự thêm
    setDeliveryFee(mockDeliveryFee)
  }, [deliveryTo])

  return (
    <div className="p-6 sticky top-30 border bg-white">
      <h2 className="text-lg font-bold text-gray-900 mb-4">
        Order Summary ({itemsCount})
      </h2>

      {/* Summary Details */}
      <div className="space-y-2 pb-4 border-b border-gray-200">
        <div className="flex justify-between">
          <Text className="text-gray-600">Item Subtotal ({itemsCount})</Text>
          <Text className="font-medium text-gray-900">
            {formatPrice(subtotal)}
          </Text>
        </div>

        {/* Delivery fee */}
        <div className="flex justify-between">
          <div className="flex gap-1 items-center">
            <Text className="text-gray-600">Deliver to:</Text>

            {deliveryTo ? (
              <button
                className="text-brand-mint flex gap-1 items-center justify-start hover:underline"
                onClick={openSelect}
              >
                <Text className="w-20 xl:w-36 truncate">{addressToString(deliveryTo)}</Text>
                <ChevronDown size={20} />
              </button>
            ) : (
              <button
                className="text-brand-mint hover:underline"
                onClick={openAdd}
              >
                +Add delivery address
              </button>
            )}
          </div>

          <Text>{formatPrice(deliveryFee)}</Text>
        </div>

        <div className="flex justify-between">
          <Text className="text-gray-600">Tax </Text>
          <Text className="font-medium text-gray-900">{formatPrice(estimatedTax)}</Text>
        </div>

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

      {/* Total */}
      <div className="flex justify-between py-4 border-b border-gray-200 mb-4">
        <Text className="text-lg font-bold text-gray-900">Total</Text>
        <Text className="text-xl font-bold text-gray-900">
          {formatPrice(Math.max(0, total))}
        </Text>
      </div>

      {/* Promo Code */}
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
                if (e.key === "Enter") {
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

      {/* Checkout Button */}
      <Button
        className="!bg-brand-mint/80 hover:bg-brand-mintHover !text-white !font-light !rounded-full"
        loading={isLoading}
        size="lg"
        fullWidth
        onClick={onCheckout}
      >
        {checkoutButtonText}
      </Button>
    </div>
  )
}

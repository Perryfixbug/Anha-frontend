'use client'

import { useState } from 'react'
import { CheckCircle2, ChevronDown, TicketPercent, X } from 'lucide-react'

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
  appliedPromoCode?: string
  onCheckout: () => void
  onPromoCodeApply?: (code: string) => void | Promise<void>
  onPromoCodeClear?: () => void
  isLoading?: boolean
  checkoutButtonText?: string
}

export const OrderSummary = ({
  itemsCount,
  subtotal,
  deliveryFee = 0,
  estimatedTax = 0,
  discountAmount = 0,
  appliedPromoCode,
  onCheckout,
  onPromoCodeApply,
  onPromoCodeClear,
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
    <div className="border bg-white p-4 sm:p-6 lg:sticky lg:top-28">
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

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            <Text className="text-gray-600">Deliver to:</Text>

            {deliveryTo ? (
              <button
                className="text-brand-mint flex gap-1 items-center justify-start hover:underline"
                type="button"
                onClick={openSelect}
              >
                <Text className="max-w-[180px] truncate sm:w-20 xl:w-36">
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
            <Text className="text-slate-700">Voucher discount</Text>
            <Text className="font-medium text-brand-mint">
              -{formatPrice(discountAmount)}
            </Text>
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
        <div className="mb-5 rounded-md border border-slate-200 bg-[#FCF8F3] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-800">
              <TicketPercent className="h-5 w-5 text-brand-mint" />
              <Text className="text-sm font-bold">Voucher</Text>
            </div>
            {appliedPromoCode && (
              <button
                aria-label="Remove voucher"
                className="rounded-full p-1 text-slate-400 transition hover:bg-white hover:text-rose-500"
                type="button"
                onClick={() => {
                  setPromoCode('')
                  onPromoCodeClear?.()
                }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {appliedPromoCode ? (
            <div className="flex items-center justify-between gap-3 rounded-md border border-brand-mint/30 bg-white px-3 py-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 font-bold text-slate-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-mint" />
                <span className="truncate uppercase">{appliedPromoCode}</span>
              </span>
              <span className="shrink-0 font-bold text-brand-mint">
                -{formatPrice(discountAmount)}
              </span>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Input
                className="h-12 w-full rounded-md border-slate-200 bg-white text-sm font-semibold uppercase placeholder:normal-case focus:!border-brand-mint focus:!ring-1 focus:!ring-brand-mint"
                placeholder="Enter voucher code"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handlePromoApply()
                  }
                }}
              />
              <Button
                className="!h-12 !w-full !rounded-md !bg-brand-mint !px-5 !text-sm !font-bold !text-white hover:!bg-brand-mintHover disabled:!bg-brand-mint/40 sm:!w-auto"
                disabled={!promoCode.trim()}
                loading={isApplyingPromo}
                size="sm"
                onClick={handlePromoApply}
              >
                Apply
              </Button>
            </div>
          )}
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

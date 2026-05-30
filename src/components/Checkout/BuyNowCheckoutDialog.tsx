'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { OrderSummary } from '@/components/cart/OrderSummary'
import { useAddress } from '@/context/address-panel'
import { orderModel } from '@/services/models/orderModel'
import { paymentModel } from '@/services/models/paymentModel'
import { shippingModel } from '@/services/models/shippingModel'
import { voucherModel } from '@/services/models/voucherModel'
import {
  CartItemType,
  CreateOrder,
  Product,
  RoomSet,
  ValidateVoucherResponse,
} from '@/types'
import { formatPrice } from '@/utils/format-price'
import StarRating from '../StarRating/StarRating'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const AddressPanel = dynamic(
  () => import('@/components/address/AddressPanel'),
  { ssr: false },
)

interface BuyNowCheckoutDialogProps {
  item: Product | RoomSet
  itemType: CartItemType
  open: boolean
  quantity: number
  setQuantity: (updater: (q: number) => number) => void
  onOpenChange: (value: boolean) => void
}

const getProductPrice = (product: Product) => {
  const originPrice = Number(product.origin_price || 0)
  const sale = Number(product.sales || 0)
  return (
    Number(product.real_price || 0) ||
    (sale > 0 ? originPrice * (1 - sale / 100) : originPrice)
  )
}

const getRoomPrice = (room: RoomSet) => {
  const originPrice = Number(room.origin_price || 0)
  const discount = Number(room.room_discount || 0)
  return discount > 0 ? originPrice * (1 - discount / 100) : originPrice
}

const getItemPrice = (item: Product | RoomSet, itemType: CartItemType) => {
  if (itemType === CartItemType.PRODUCT) return getProductPrice(item as Product)
  return getRoomPrice(item as RoomSet)
}

const getItemName = (item: Product | RoomSet) => item.name || 'Item'

const getItemImage = (item: Product | RoomSet) =>
  ('image_url' in item && item.image_url) || item.images?.[0]?.image_url || ''

const getItemOriginPrice = (item: Product | RoomSet) =>
  Number(item.origin_price || 0)

const getItemDiscount = (item: Product | RoomSet, itemType: CartItemType) =>
  itemType === CartItemType.PRODUCT
    ? Number((item as Product).sales || 0)
    : Number((item as RoomSet).room_discount || 0)

const getItemCode = (item: Product | RoomSet) =>
  item.code || item.public_id || ''

const getItemStock = (item: Product | RoomSet, itemType: CartItemType) =>
  itemType === CartItemType.PRODUCT
    ? Number((item as Product).quantity || 0)
    : Number((item as RoomSet).store || 0)

const getItemRating = (item: Product | RoomSet) => Number(item.rate || 4.5)

const getItemReviews = (item: Product | RoomSet, itemType: CartItemType) =>
  itemType === CartItemType.PRODUCT
    ? Number((item as Product).reviews || 120)
    : 120

export default function BuyNowCheckoutDialog({
  item,
  itemType,
  open,
  quantity,
  setQuantity,
  onOpenChange,
}: BuyNowCheckoutDialogProps) {
  const router = useRouter()
  const { deliveryTo, isOpen: isAddressPanelOpen } = useAddress()
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [isLoadingDeliveryFee, setIsLoadingDeliveryFee] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [appliedVoucher, setAppliedVoucher] =
    useState<ValidateVoucherResponse | null>(null)

  const unitPrice = useMemo(
    () => getItemPrice(item, itemType),
    [item, itemType],
  )
  const subtotal = unitPrice * quantity
  const originPrice = getItemOriginPrice(item)
  const discount = getItemDiscount(item, itemType)
  const stock = getItemStock(item, itemType)
  const estimatedTax =
    itemType === CartItemType.PRODUCT
      ? Math.round(subtotal * (Number((item as Product).tax || 0) / 100))
      : 0

  useEffect(() => {
    setAppliedVoucher(null)
  }, [subtotal])

  useEffect(() => {
    if (
      !open ||
      !deliveryTo ||
      !deliveryTo.district_id ||
      !deliveryTo.ward_code
    ) {
      setDeliveryFee(0)
      setIsLoadingDeliveryFee(false)
      return undefined
    }

    let mounted = true

    const loadDeliveryFee = async () => {
      setIsLoadingDeliveryFee(true)
      const [fee, error] = await shippingModel.getFee({
        insurance_value: Math.round(subtotal),
        items: [
          {
            height: 50,
            length: 50,
            name: getItemName(item),
            quantity,
            weight: 50,
            width: 50,
          },
        ],
        to_district_id: Number(deliveryTo.district_id),
        to_ward_code: String(deliveryTo.ward_code),
      })

      if (!mounted) return
      if (error)
        toast.error(error.message || 'Could not calculate delivery fee')
      setDeliveryFee(Number(fee || 0))
      setIsLoadingDeliveryFee(false)
    }

    loadDeliveryFee()

    return () => {
      mounted = false
    }
  }, [deliveryTo, item, open, quantity, subtotal])

  const handlePromoCodeApply = async (code: string) => {
    if (subtotal <= 0) {
      toast.error('Please select items before applying a voucher')
      return
    }

    const [voucher, error] = await voucherModel.validate({
      code,
      subtotal,
    })

    if (error || !voucher) {
      setAppliedVoucher(null)
      toast.error(error?.message || 'Voucher is not valid')
      return
    }

    setAppliedVoucher(voucher)
    toast.success(`Applied voucher ${voucher.code}`)
  }

  const handleCheckout = async () => {
    if (!deliveryTo) {
      toast.error('Please select a delivery address before checkout')
      return
    }

    if (isLoadingDeliveryFee) {
      toast.error('Delivery fee is still loading. Please try again in a moment')
      return
    }

    setIsCheckingOut(true)

    const createOrder: CreateOrder = {
      deliveryFee,
      deliveryTo,
      items: [
        itemType === CartItemType.PRODUCT
          ? { product_id: item.id, quantity }
          : { roomset_id: item.id, quantity },
      ],
      tax_rate:
        subtotal > 0 ? Number(((estimatedTax / subtotal) * 100).toFixed(2)) : 0,
      voucher_code: appliedVoucher?.code,
    }

    const [order, orderError] = await orderModel.createOrder(createOrder)
    if (orderError || !order) {
      toast.error(orderError?.message || 'Something went wrong during checkout')
      setIsCheckingOut(false)
      return
    }

    const [paymentUrl, paymentError] = await paymentModel.create(
      order.public_id,
    )
    if (paymentError || !paymentUrl) {
      toast.error(
        paymentError?.message || 'Something went wrong during payment',
      )
      setIsCheckingOut(false)
      return
    }

    onOpenChange(false)
    router.push(paymentUrl)
    setIsCheckingOut(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto rounded-md p-0">
        <div className="border-b border-slate-100 px-6 py-5">
          <DialogTitle className="font-serif text-3xl text-brand-dark">
            Checkout
          </DialogTitle>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Complete your order for {getItemName(item)}.
          </p>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_380px]">
          <section className="rounded-md border border-slate-200 bg-[#FCF8F3] p-3 sm:p-4">
            {isAddressPanelOpen ? (
              <AddressPanel />
            ) : (
              <div className="flex gap-4 rounded-md bg-white p-4 sm:gap-5">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:size-28">
                  {getItemImage(item) ? (
                    <img
                      alt={getItemName(item)}
                      className="h-full w-full object-cover"
                      src={optimizeCloudinaryUrl(getItemImage(item))}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-950 sm:text-lg">
                    {getItemName(item)}
                  </h3>

                  {getItemCode(item) ? (
                    <p className="mt-1 text-xs font-medium text-slate-400 sm:text-sm">
                      Code: {getItemCode(item)}
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="text-lg font-semibold leading-none text-brand-mint sm:text-xl">
                      {formatPrice(unitPrice)}
                    </span>
                    {discount > 0 && originPrice > unitPrice ? (
                      <>
                        <span className="text-sm text-slate-500 line-through sm:text-base">
                          {formatPrice(originPrice)}
                        </span>
                        <span className="rounded-md bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-500 sm:text-sm">
                          -{discount}%
                        </span>
                      </>
                    ) : null}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <StarRating rating={getItemRating(item)} />
                    <span className="text-xs font-medium text-slate-500 sm:text-sm">
                      ({getItemReviews(item, itemType)})
                    </span>
                  </div>

                  <div className="mt-4 flex w-fit items-center rounded-md border border-slate-200 bg-white">
                    <button
                      className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={quantity <= 1}
                      type="button"
                      onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                    >
                      -
                    </button>
                    <span className="min-w-9 px-3 py-1.5 text-center text-sm font-semibold text-slate-950">
                      {quantity}
                    </span>
                    <button
                      className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={stock > 0 && quantity >= stock}
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          stock > 0 && q >= stock ? q : q + 1,
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          <OrderSummary
            appliedPromoCode={appliedVoucher?.code}
            checkoutButtonText="Pay now"
            deliveryFee={deliveryFee}
            discountAmount={Number(appliedVoucher?.discountAmount || 0)}
            estimatedTax={estimatedTax}
            isLoading={isLoadingDeliveryFee || isCheckingOut}
            itemsCount={quantity}
            subtotal={subtotal}
            onCheckout={handleCheckout}
            onPromoCodeApply={handlePromoCodeApply}
            onPromoCodeClear={() => setAppliedVoucher(null)}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

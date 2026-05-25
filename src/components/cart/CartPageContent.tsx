'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

import { ROUTES } from '@/constants/routes'
import { useAddress } from '@/context/address-panel'
import { useCart } from '@/context/cart'
import { CartItemsList } from '@/components/cart/CartItemsList'
import { OrderSummary } from '@/components/cart/OrderSummary'
import { Text } from '@/components/Text'
import { orderModel } from '@/services/models/orderModel'
import { paymentModel } from '@/services/models/paymentModel'
import { shippingModel } from '@/services/models/shippingModel'
import { voucherModel } from '@/services/models/voucherModel'
import {
  CartItem,
  CartItemType,
  CreateOrder,
  ValidateVoucherResponse,
} from '@/types'

const AddressPanel = dynamic(
  () => import('@/components/address/AddressPanel'),
  { ssr: false },
)

const getItemPrice = (item: CartItem) => {
  if (item.type === CartItemType.PRODUCT && item.product) {
    return item.product.real_price || item.product.origin_price
  }

  if (item.type === CartItemType.ROOMSET && item.roomset) {
    return item.roomset.origin_price
  }

  return 0
}

const getItemTaxRate = (item: CartItem) => {
  if (item.type === CartItemType.PRODUCT && item.product) {
    return Number(item.product.tax || 0)
  }

  return 0
}

const getItemName = (item: CartItem) => {
  if (item.type === CartItemType.PRODUCT && item.product) {
    return item.product.name
  }

  if (item.type === CartItemType.ROOMSET && item.roomset) {
    return item.roomset.name
  }

  return 'Item'
}

export default function CartPageContent() {
  const router = useRouter()
  const { cartItems } = useCart()
  const { deliveryTo, isOpen } = useAddress()
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [isLoadingDeliveryFee, setIsLoadingDeliveryFee] = useState(false)
  const [appliedVoucher, setAppliedVoucher] =
    useState<ValidateVoucherResponse | null>(null)

  const selectedCartItems = useMemo(
    () => cartItems.filter((item) => selectedItems.has(item.id)),
    [cartItems, selectedItems],
  )

  const totals = useMemo(() => {
    let subtotal = 0
    let itemCount = 0
    let estimatedTax = 0

    selectedCartItems.forEach((item) => {
      const price = getItemPrice(item)
      const itemSubtotal = price * item.quantity

      subtotal += itemSubtotal
      itemCount += item.quantity
      estimatedTax += itemSubtotal * (getItemTaxRate(item) / 100)
    })

    return {
      subtotal,
      itemCount,
      estimatedTax: Math.round(estimatedTax),
      taxRate: subtotal > 0 ? (estimatedTax / subtotal) * 100 : 0,
    }
  }, [selectedCartItems])

  useEffect(() => {
    setAppliedVoucher(null)
  }, [totals.subtotal])

  useEffect(() => {
    if (!deliveryTo || selectedCartItems.length === 0) {
      setDeliveryFee(0)
      setIsLoadingDeliveryFee(false)
      return undefined
    }

    if (!deliveryTo.district_id || !deliveryTo.ward_code) {
      setDeliveryFee(0)
      setIsLoadingDeliveryFee(false)
      return undefined
    }

    const toDistrictId = deliveryTo.district_id
    const toWardCode = String(deliveryTo.ward_code)
    let mounted = true

    const loadDeliveryFee = async () => {
      setIsLoadingDeliveryFee(true)

      const [fee, feeError] = await shippingModel.getFee({
        insurance_value: Math.round(totals.subtotal),
        items: selectedCartItems.map((item) => ({
          name: getItemName(item),
          quantity: item.quantity,
          height: 50,
          length: 50,
          weight: 50,
          width: 50,
        })),
        to_district_id: toDistrictId,
        to_ward_code: toWardCode,
      })

      if (!mounted) return

      if (feeError) {
        toast.error(feeError.message || 'Could not calculate delivery fee')
      }

      setDeliveryFee(Number(fee || 0))
      setIsLoadingDeliveryFee(false)
    }

    loadDeliveryFee()

    return () => {
      mounted = false
    }
  }, [deliveryTo, selectedCartItems, totals.subtotal])

  const handleSelectItem = (id: string, selected: boolean) => {
    const newSelected = new Set(selectedItems)
    if (selected) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedItems(newSelected)
  }

  const handlePromoCodeApply = async (code: string) => {
    if (totals.subtotal <= 0) {
      toast.error('Please select items before applying a voucher')
      return
    }

    const [voucher, error] = await voucherModel.validate({
      code,
      subtotal: totals.subtotal,
    })

    if (error || !voucher) {
      setAppliedVoucher(null)
      toast.error(error?.message || 'Voucher is not valid')
      return
    }

    setAppliedVoucher(voucher)
    toast.success(`Applied voucher ${voucher.code}`)
  }

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedItems(new Set(cartItems.map((item) => item.id)))
    } else {
      setSelectedItems(new Set())
    }
  }

  const handleCheckout = async () => {
    if (selectedItems.size === 0) {
      toast.error('Please select at least one item to checkout')
      return
    }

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
      items: [],
      tax_rate: Number(totals.taxRate.toFixed(2)),
      voucher_code: appliedVoucher?.code,
    }

    selectedCartItems.forEach((item) => {
      if (item.type === CartItemType.PRODUCT && item.product) {
        createOrder.items.push({
          product_id: item.product.id,
          quantity: item.quantity,
        })
      } else if (item.type === CartItemType.ROOMSET && item.roomset) {
        createOrder.items.push({
          roomset_id: item.roomset.id,
          quantity: item.quantity,
        })
      }
    })

    if (createOrder.items.length === 0) {
      toast.error('Không tìm thấy mục hợp lệ để thanh toán')
      setIsCheckingOut(false)
      return
    }

    const [order, orderErr] = await orderModel.createOrder(createOrder)
    if (orderErr || !order) {
      toast.error('Something went wrong during checkout')
      setIsCheckingOut(false)
      return
    }

    const [paymentUrl, paymentErr] = await paymentModel.create(order.public_id)
    if (paymentErr || !paymentUrl) {
      toast.error('Something went wrong during checkout')
      setIsCheckingOut(false)
      return
    }

    router.push(paymentUrl)
    setIsCheckingOut(false)
  }

  return (
    <div className="min-h-screen bg-[#FCF8F3]">
      <div className="container mx-auto p-4">
        <Link
          className="text-brand-mint hover:text-brand-mintHover hover:underline underline-offset-1 flex items-center gap-1"
          href={ROUTES.HOME}
        >
          <ArrowLeft size={20} />
          Back to shopping
        </Link>
      </div>

      <div className="container mx-auto px-4 pb-10">
        {cartItems.length === 0 ? (
          <div className="rounded-lg p-12 text-center">
            <Text className="text-gray-600 text-lg mb-4">
              Your cart is empty
            </Text>
            <Link
              className="inline-block px-6 py-2 bg-brand-mint text-white rounded-lg hover:bg-brand-mint/90 transition-colors"
              href={ROUTES.HOME}
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
            <div className="lg:col-span-2">
              {isOpen ? (
                <AddressPanel />
              ) : (
                <CartItemsList
                  items={cartItems}
                  selectedItems={selectedItems}
                  onSelectAll={handleSelectAll}
                  onSelectItem={handleSelectItem}
                />
              )}
            </div>

            <OrderSummary
              appliedPromoCode={appliedVoucher?.code}
              deliveryFee={deliveryFee}
              discountAmount={appliedVoucher?.discountAmount || 0}
              estimatedTax={totals.estimatedTax}
              isLoading={isCheckingOut || isLoadingDeliveryFee}
              itemsCount={totals.itemCount}
              subtotal={totals.subtotal}
              onCheckout={handleCheckout}
              onPromoCodeApply={handlePromoCodeApply}
              onPromoCodeClear={() => setAppliedVoucher(null)}
            />
          </div>
        )}
      </div>
    </div>
  )
}

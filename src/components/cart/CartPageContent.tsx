'use client'

import { useEffect, useMemo, useState } from 'react'
import { useCart } from '@/context/cart'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/constants/routes'
import { CartItemsList } from '@/components/cart/CartItemsList'
import { OrderSummary } from '@/components/cart/OrderSummary'
import { Text } from '@/components/Text'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAddress } from '@/context/address-panel'
import AddressPanel from '@/components/address/AddressPanel'
import { paymentModel } from '@/services/models/paymentModel'
import { orderModel } from '@/services/models/orderModel'
import { CartItemType, CreateOrder } from '@/types'
import client from '@/services/request/client'

export default function CartPageContent() {
  const router = useRouter()
  const { cartItems } = useCart()
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [isLoadingDeliveryFee, setIsLoadingDeliveryFee] = useState(false)
  const { deliveryTo, isOpen } = useAddress()

  const selectedCartItems = useMemo(
    () => cartItems.filter((item) => selectedItems.has(item.id)),
    [cartItems, selectedItems],
  )

  // Calculate totals based on selected items
  const totals = useMemo(() => {
    let subtotal = 0
    let itemCount = 0
    let estimatedTax = 0

    selectedCartItems.forEach((item) => {
      const price =
        item.type === CartItemType.ROOMSET
          ? item.roomset?.origin_price || 0
          : item.product?.real_price || 0
      const taxRate =
        item.type === CartItemType.PRODUCT ? Number(item.product?.tax || 0) : 0

      subtotal += price * item.quantity
      itemCount += item.quantity
      estimatedTax += price * item.quantity * (taxRate / 100)
    })

    return {
      subtotal,
      itemCount,
      estimatedTax: Math.round(estimatedTax),
      taxRate: subtotal > 0 ? (estimatedTax / subtotal) * 100 : 0,
    }
  }, [selectedCartItems])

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

    let mounted = true

    const loadDeliveryFee = async () => {
      setIsLoadingDeliveryFee(true)

      const [fee, feeError] = await client.post('/shipping/ghn/fee', {
        insurance_value: Math.round(totals.subtotal),
        items: selectedCartItems.map((item) => ({
          name:
            item.type === CartItemType.ROOMSET
              ? item.roomset?.name || 'Room set'
              : item.product?.name || 'Product',
          quantity: item.quantity,
        })),
        to_district_id: deliveryTo.district_id,
        to_ward_code: String(deliveryTo.ward_code),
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
    }

    selectedItems.forEach((id) => {
      const item = cartItems.find((v) => v.id === id)
      if (item) {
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
    if (paymentErr) {
      toast.error('Something went wrong during checkout')
      setIsCheckingOut(false)
      return
    }

    if (paymentUrl) {
      router.push(paymentUrl)
    }
  }

  return (
    <div className="min-h-screen bg-[#FCF8F3]">
      {/* Header */}
      <div className="container mx-auto p-4">
        <Link
          className="text-brand-mint hover:text-brand-mintHover hover:underline underline-offset-1 flex items-center gap-1"
          href={ROUTES.HOME}
        >
          <ArrowLeft size={20} />
          Back to shopping
        </Link>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4">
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}

            <div className="lg:col-span-2">
              {isOpen ? (
                <AddressPanel />
              ) : (
                <CartItemsList
                  items={cartItems}
                  selectedItems={selectedItems}
                  onSaveForLater={() => {
                    // TODO: Implement save for later
                  }}
                  onSelectAll={handleSelectAll}
                  onSelectItem={handleSelectItem}
                />
              )}
            </div>

            {/* Order Summary */}
            <OrderSummary
              deliveryFee={deliveryFee}
              estimatedTax={totals.estimatedTax}
              isLoading={isCheckingOut || isLoadingDeliveryFee}
              itemsCount={totals.itemCount}
              subtotal={totals.subtotal}
              onCheckout={handleCheckout}
              onPromoCodeApply={async () => {
                // TODO: Implement promo code validation
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState, useMemo } from 'react'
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
import { orderModel } from '@/services/models/orderModel'
import { paymentModel } from '@/services/models/paymentModel'
import { CreateOrder } from '@/types'
import { CartItemType } from '@/types/model/cart'
import dynamic from 'next/dynamic'

const AddressPanel = dynamic(
  () => import('@/components/address/AddressPanel'),
  { ssr: false },
)

const TAX_RATE_PERCENT = 10

export default function CartPageContent() {
  const router = useRouter()
  const { cartItems } = useCart()
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [deliveryFee, setDeliveryFee] = useState(0)
  const { isOpen } = useAddress()

  // Get price for item based on type
  const getItemPrice = (item: any) => {
    if (item.type === CartItemType.PRODUCT && item.product) {
      return item.product.real_price || item.product.origin_price
    }
    if (item.type === CartItemType.ROOMSET && item.roomset) {
      return item.roomset.origin_price
    }
    return 0
  }

  // Calculate totals based on selected items
  const totals = useMemo(() => {
    let subtotal = 0
    let itemCount = 0

    cartItems.forEach((item) => {
      if (selectedItems.has(item.id)) {
        const price = getItemPrice(item)
        subtotal += price * item.quantity
        itemCount += item.quantity
      }
    })

    const estimatedTax = subtotal * (TAX_RATE_PERCENT / 100)

    return {
      subtotal,
      itemCount,
      estimatedTax: Math.round(estimatedTax),
      taxRate: subtotal > 0 ? TAX_RATE_PERCENT : 0,
    }
  }, [cartItems, selectedItems])

  // ĐÃ SỬA: Loại bỏ toán tử 3 ngôi lồng nhau (no-nested-ternary)
  const shippingItems = useMemo(() => {
    return cartItems
      .filter((item) => selectedItems.has(item.id))
      .map((item) => {
        let itemName = 'Item'

        if (item.type === CartItemType.PRODUCT && item.product) {
          itemName = item.product.name
        } else if (item.type === CartItemType.ROOMSET && item.roomset) {
          itemName = item.roomset.name
        }

        return {
          name: itemName,
          quantity: item.quantity,
        }
      })
  }, [cartItems, selectedItems])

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

    setIsCheckingOut(true)
    const createOrder: CreateOrder = {
      deliveryFee,
      items: [],
      tax_rate: totals.taxRate,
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

    const [order, orderErr] = await orderModel.create(createOrder)
    if (orderErr) {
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

    router.push(paymentUrl)

    setIsCheckingOut(false)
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Cart Items */}

            <div className="lg:col-span-2">
              {isOpen ? (
                <AddressPanel />
              ) : (
                <CartItemsList
                  items={cartItems}
                  selectedItems={selectedItems}
                  onSaveForLater={(id) => {
                    // TODO: Implement save for later
                    // eslint-disable-next-line no-console
                    console.log('Save for later:', id)
                  }}
                  onSelectAll={handleSelectAll}
                  onSelectItem={handleSelectItem}
                />
              )}
            </div>

            {/* Order Summary */}
            <OrderSummary
              estimatedTax={totals.estimatedTax}
              isLoading={isCheckingOut}
              itemsCount={totals.itemCount}
              shippingItems={shippingItems}
              subtotal={totals.subtotal}
              onCheckout={handleCheckout}
              onDeliveryFeeChange={setDeliveryFee}
              onPromoCodeApply={async (code) => {
                // TODO: Implement promo code validation
                // eslint-disable-next-line no-console
                console.log('Apply promo code:', code)
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

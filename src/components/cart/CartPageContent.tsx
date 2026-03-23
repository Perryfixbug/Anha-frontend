"use client"

import { useState, useMemo } from "react"
import { useCart } from "@/context/cart"
import { useRouter } from "next/navigation"
import { ROUTES } from "@/constants/routes"
import { CartItemsList } from "@/components/cart/CartItemsList"
import { OrderSummary } from "@/components/cart/OrderSummary"
import { Text } from "@/components/Text"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import toast from "react-hot-toast"
import { useAddress } from "@/context/address-panel"
import AddressPanel from "@/components/address/AddressPanel"

export default function CartPageContent() {
  const router = useRouter()
  const { cartItems } = useCart()
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const { isOpen } = useAddress()

  // Calculate totals based on selected items
  const totals = useMemo(() => {
    let subtotal = 0
    let itemCount = 0
    let estimatedTax = 0

    cartItems.forEach((item) => {
      if (selectedItems.has(item.id)) {
        subtotal += item.product.real_price * item.quantity
        itemCount += item.quantity
        estimatedTax += item.product.real_price * item.product.tax
      }
    })

    return {
      subtotal,
      itemCount,
      estimatedTax
    }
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
      toast.error("Please select at least one item to checkout")
      return
    }

    setIsCheckingOut(true)
    try {
      // TODO: Implement checkout logic
      router.push(ROUTES.CHECKOUT)
    } catch (error) {
      console.error("Checkout error:", error)
      alert("Something went wrong during checkout")
    } finally {
      setIsCheckingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FCF8F3]">
      {/* Header */}
      <div className="container mx-auto p-4">
        <Link className="text-brand-mint hover:text-brand-mintHover hover:underline underline-offset-1 flex items-center gap-1" href={ROUTES.HOME}>
          <ArrowLeft size={20}/>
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
              {isOpen ? 
              <AddressPanel /> 
              :
              <CartItemsList
                items={cartItems}
                selectedItems={selectedItems}
                onSaveForLater={(id) => {
                  // TODO: Implement save for later
                  console.log("Save for later:", id)
                }}
                onSelectAll={handleSelectAll}
                onSelectItem={handleSelectItem}
              />
              }
            </div>

            {/* Order Summary */}
            <OrderSummary
              estimatedTax={totals.estimatedTax}
              isLoading={isCheckingOut}
              itemsCount={totals.itemCount}
              subtotal={totals.subtotal}
              onCheckout={handleCheckout}
              onPromoCodeApply={async (code) => {
                // TODO: Implement promo code validation
                console.log("Apply promo code:", code)
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

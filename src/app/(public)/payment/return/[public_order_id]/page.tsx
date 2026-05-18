'use client'

import { orderModel } from '@/services/models/orderModel'
import { Order, OrderProductType } from '@/types'
import { formatPrice } from '@/utils/format-price'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { dateToString } from '@/utils/date-to-string'

const shippingAddressToString = (order?: Order) =>
  [
    order?.shipping?.specific,
    order?.shipping?.ward,
    order?.shipping?.district,
    order?.shipping?.city,
  ]
    .filter(Boolean)
    .join(', ')

export default function PaymentReturnPage() {
  const { public_order_id } = useParams()
  const [order, setOrder] = useState<Order>()

  useEffect(() => {
    async function fetchOrder() {
      if (!public_order_id) return

      const [order, err] = await orderModel.getOne(public_order_id.toString())
      if (err) {
        toast.error('There was error while get order')
      }
      setOrder(order)
    }
    fetchOrder()
  }, [public_order_id])

  const itemSubtotal = useMemo(
    () =>
      order?.items.reduce(
        (sum, item) => sum + Number(item.origin_price) * item.quantity,
        0,
      ) || 0,
    [order],
  )

  const tax = useMemo(
    () => Math.round((itemSubtotal * (order?.tax_rate || 0)) / 100),
    [itemSubtotal, order?.tax_rate],
  )

  const getItemImage = (item: any) => {
    if (item.type === OrderProductType.PRODUCT && item.product) {
      return (
        item.product.image_url ||
        item.product.images?.[0].image_url ||
        '/place_holder.jpg'
      )
    }
    if (item.type === OrderProductType.ROOMSET && item.roomset) {
      return item.roomset.images?.[0].image_url || '/place_holder.jpg'
    }
    return '/place_holder.jpg'
  }

  const getItemName = (item: any) => {
    if (item.type === OrderProductType.PRODUCT && item.product) {
      return item.product.name
    }
    if (item.type === OrderProductType.ROOMSET && item.roomset) {
      return item.roomset.name
    }
    return 'Unknown Item'
  }

  const getItemDescription = (item: any) => {
    if (item.type === OrderProductType.PRODUCT && item.product) {
      return item.product.description || ''
    }
    if (item.type === OrderProductType.ROOMSET && item.roomset) {
      return `${item.roomset.products?.length || 0} sản phẩm`
    }
    return ''
  }

  const getItemCode = (item: any) => {
    if (item.type === OrderProductType.PRODUCT && item.product) {
      return item.product.code
    }
    if (item.type === OrderProductType.ROOMSET && item.roomset) {
      return item.roomset.code
    }
    return ''
  }

  return (
    <div className="min-h-screen bg-[#FCF8F3] flex items-center justify-center">
      <div className="w-full max-w-2xl flex flex-col gap-6 justify-center rounded-2xl">
        {/* Header */}
        <div className="text-center">
          <p className="text-lg">Thank you for choosing us</p>
          <h1 className="text-2xl font-semibold font-serif">
            We have received your order and it will soon be processed
          </h1>
        </div>

        {/* Info */}
        <div className="bg-orange-100 p-4 flex justify-between items-center text-sm mb-6">
          <div>
            <p className="font-semibold">Order Code:</p>
            <p>{order?.code}</p>
          </div>
          <div>
            <p className="font-semibold">Order Date:</p>
            <p>{dateToString(order?.createdAt)}</p>
          </div>
          <div>
            <p className="font-semibold">EDD:</p>
            <p>
              {order?.shipping?.estimate_ship_date
                ? dateToString(order.shipping.estimate_ship_date)
                : 'Pending'}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-start items-start">
          {/* Order Summary */}
          <div className="md:col-span-2 ">
            <h2 className="text-lg font-semibold mb-4">
              Order Summary ({order?.items.length})
            </h2>

            <div className="space-y-4">
              {order?.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 items-center pb-4 border-b"
                >
                  <Image
                    alt={getItemName(item)}
                    className="rounded-lg object-cover"
                    height={80}
                    src={getItemImage(item)}
                    width={80}
                  />

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{getItemName(item)}</p>
                      {item.type === OrderProductType.ROOMSET && (
                        <span className="text-xs bg-brand-mint/10 text-brand-mint px-2 py-0.5 rounded">
                          Room Set
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {getItemDescription(item)}
                    </p>
                    {getItemCode(item) && (
                      <p className="text-xs text-gray-400 mt-1">
                        Code: {getItemCode(item)}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="font-medium">
                      {formatPrice(item.origin_price)}
                    </p>
                    <p className="text-sm text-gray-500">x{item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="mt-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span>Item Subtotal</span>
                <span>{formatPrice(order?.totalAmount || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery fee</span>
                <span>
                  {order?.shipping?.fee
                    ? formatPrice(order.shipping.fee)
                    : 'Pending'}
                </span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span>{formatPrice(tax)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-base pt-2 border-t">
                <span>Total</span>
                <span>{formatPrice(order?.totalAmount || 0)}</span>
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div>
            <h2 className="text-lg font-semibold">Shipping Address</h2>
            <div className="text-sm text-gray-600">
              <p>{order?.user.name}</p>
              <p>Address details</p>
              <p>
                {shippingAddressToString(order)
                  ? shippingAddressToString(order)
                  : 'Pending'}
              </p>
            </div>
          </div>
        </div>

        {/* Button */}
        <button className="bg-brand-mint hover:bg-brand-mintHover text-white py-3 w-full rounded-full">
          Track Your Order
        </button>
      </div>
    </div>
  )
}

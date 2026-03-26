'use client'

import { addressToString } from '@/utils/address-to-string'
import { orderModel } from '@/services/models/orderModel'
import { Order } from '@/types'
import { formatPrice } from '@/utils/format-price'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { dateToString } from '@/utils/date-to-string'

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

  const tax = useMemo(
    () => ((order?.totalAmount || 0) * (order?.tax_rate || 0)) / 100,
    [order],
  )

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
              {order?.estimate_ship_date
                ? dateToString(order.estimate_ship_date)
                : 'Đang chờ'}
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
                <div key={item.id} className="flex gap-4 items-center pb-4">
                  <Image
                    alt={item.product.name}
                    className="rounded-lg object-cover"
                    height={80}
                    src={
                      item.product.image_url ||
                      item.product.images?.[0].image_url ||
                      '/place_holder.jpg'
                    }
                    width={80}
                  />

                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-gray-500">
                      {item.product.description}
                    </p>
                  </div>

                  <p className="font-medium">
                    {formatPrice(item.origin_price)}
                  </p>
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
                <span>Deliver fee</span>
                <span>
                  {order?.deliveryFee
                    ? formatPrice(order?.deliveryFee)
                    : 'Đang chờ'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2">
                <span>Total</span>
                <span>{formatPrice(order?.totalAmount || 0 + tax)}</span>
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div>
            <h2 className="text-lg font-semibold">Shipping Address</h2>
            <div className="text-sm text-gray-600">
              <p>{order?.user.name}</p>
              <p>Số nhà, phường, xã, Tỉnh</p>
              <p>
                {order?.deliveryTo
                  ? addressToString(order?.deliveryTo)
                  : 'Đang chờ'}
              </p>
            </div>
          </div>
        </div>

        {/* Button */}
        <button className="bg-brand-mint hover:bg-brand-mintHover text-white py-3 w-full rounded-full">
          Your Order Shipping Progress
        </button>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CalendarDays, MapPin, Package, ReceiptText, Truck } from 'lucide-react'
import { orderModel } from '@/services/models/orderModel'
import { Order, OrderProduct, OrderProductType } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { Spinner } from '@/components/Loader'
import { ROUTES } from '@/constants/routes'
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

const fallbackItems = [
  {
    id: 'fallback-1',
    name: 'Nice Sofa',
    description: 'Stylish cafe chair',
    price: 1500000,
    quantity: 2,
    image: '/thumbnail.jpeg',
  },
  {
    id: 'fallback-2',
    name: 'Nice Sofa',
    description: 'Stylish cafe chair',
    price: 1500000,
    quantity: 1,
    image: '/thumbnail.jpeg',
  },
  {
    id: 'fallback-3',
    name: 'Nice Sofa',
    description: 'Stylish cafe chair',
    price: 1500000,
    quantity: 1,
    image: '/thumbnail.jpeg',
  },
]

const getItemName = (item: OrderProduct) => {
  if (item.type === OrderProductType.PRODUCT && item.product) {
    return item.product.name
  }

  if (item.type === OrderProductType.ROOMSET && item.roomset) {
    return item.roomset.name
  }

  return 'Order item'
}

const getItemDescription = (item: OrderProduct) => {
  if (item.type === OrderProductType.PRODUCT && item.product) {
    return item.product.description || 'Product'
  }

  if (item.type === OrderProductType.ROOMSET && item.roomset) {
    return `${item.roomset.products?.length || 0} products`
  }

  return ''
}

const getItemImage = (item: OrderProduct) => {
  if (item.type === OrderProductType.PRODUCT && item.product) {
    return item.product.image_url || item.product.images?.[0]?.image_url
  }

  if (item.type === OrderProductType.ROOMSET && item.roomset) {
    return item.roomset.images?.[0]?.image_url
  }

  return undefined
}

export default function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const publicOrderId =
    searchParams.get('public_order_id') || searchParams.get('orderId')
  const [order, setOrder] = useState<Order>()
  const [isLoading, setIsLoading] = useState(!!publicOrderId)

  useEffect(() => {
    if (!publicOrderId) return

    let mounted = true
    const orderId = publicOrderId

    async function fetchOrder() {
      setIsLoading(true)
      const [data] = await orderModel.getOne(orderId)
      if (!mounted) return
      setOrder(data)
      setIsLoading(false)
    }

    fetchOrder()

    return () => {
      mounted = false
    }
  }, [publicOrderId])

  const orderItems = order?.items || []
  const hasOrderItems = orderItems.length > 0
  const itemSubtotal = hasOrderItems
    ? orderItems.reduce(
        (sum, item) => sum + Number(item.origin_price) * item.quantity,
        0,
      )
    : 9000000
  const subtotal = itemSubtotal
  const deliveryFee = order?.shipping?.fee || 150000
  const tax = useMemo(
    () => Math.round((itemSubtotal * (order?.tax_rate || 0)) / 100),
    [itemSubtotal, order?.tax_rate],
  )
  const estimatedTax = order ? tax : 150000
  const total = subtotal + deliveryFee + estimatedTax

  return (
    <div className="min-h-screen bg-[#FCF8F3] px-4 py-14">
      <section className="mx-auto w-full max-w-3xl">
        <div className="text-center">
          <p className="text-sm font-medium text-brand-dark">
            Thank you for choosing us
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-brand-dark md:text-3xl">
            We have received your order and it will soon be processed
          </h1>
        </div>

        <div className="mx-auto mt-5 grid max-w-2xl grid-cols-1 gap-4 bg-[#F7E8D6] px-5 py-4 text-sm sm:grid-cols-3">
          <div className="flex gap-3">
            <Package className="mt-1 h-6 w-6 shrink-0 stroke-[1.6]" />
            <div>
              <p className="font-bold text-brand-dark">Order Number:</p>
              <p className="flex min-h-5 items-center">
                {isLoading ? <Spinner size="sm" /> : order?.code || 'AAA-AAAA'}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <CalendarDays className="mt-1 h-6 w-6 shrink-0 stroke-[1.6]" />
            <div>
              <p className="font-bold text-brand-dark">Order Date:</p>
              <p>{dateToString(order?.createdAt || new Date())}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Truck className="mt-1 h-6 w-6 shrink-0 stroke-[1.6]" />
            <div>
              <p className="font-bold text-brand-dark">EDD:</p>
              <p>
                {order?.shipping?.estimate_ship_date
                  ? dateToString(order.shipping.estimate_ship_date)
                  : 'Pending'}
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 grid max-w-2xl grid-cols-1 gap-8 md:grid-cols-[1.35fr_1fr]">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-brand-dark">
              Order Summary ({hasOrderItems ? orderItems.length : 3})
            </h2>

            <div className="mt-2 space-y-3">
              {hasOrderItems
                ? orderItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[64px_1fr_auto] gap-3"
                    >
                      <div className="relative h-16 w-16 overflow-hidden bg-gray-100">
                        <Image
                          alt={getItemName(item)}
                          className="object-cover"
                          src={getItemImage(item) || '/placeholder.webp'}
                          fill
                        />
                        {item.quantity > 1 && (
                          <span className="absolute right-0 top-0 grid h-5 w-5 place-items-center rounded-full bg-brand-mint text-xs text-white">
                            {item.quantity}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-brand-dark">
                          {getItemName(item)}
                        </p>
                        <p className="mt-5 text-sm text-gray-400">
                          {getItemDescription(item)}
                        </p>
                      </div>
                      <div className="text-right text-sm">
                        <p>{formatPrice(Number(item.origin_price))}</p>
                        <p className="mt-1 text-brand-mint">Remove</p>
                      </div>
                    </div>
                  ))
                : fallbackItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[64px_1fr_auto] gap-3"
                    >
                      <div className="relative h-16 w-16 overflow-hidden bg-gray-100">
                        <Image
                          alt={item.name}
                          className="object-cover"
                          src={item.image}
                          fill
                        />
                        {item.quantity > 1 && (
                          <span className="absolute right-0 top-0 grid h-5 w-5 place-items-center rounded-full bg-brand-mint text-xs text-white">
                            {item.quantity}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-brand-dark">
                          {item.name}
                        </p>
                        <p className="mt-5 text-sm text-gray-400">
                          {item.description}
                        </p>
                      </div>
                      <div className="text-right text-sm">
                        <p>{formatPrice(item.price)}</p>
                        <p className="mt-1 text-brand-mint">Remove</p>
                      </div>
                    </div>
                  ))}
            </div>

            <div className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between">
                <span>
                  Item Subtotal ({hasOrderItems ? orderItems.length : 3})
                </span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>
                  Deliver to{' '}
                  <span className="text-brand-mint">
                    {shippingAddressToString(order)
                      ? shippingAddressToString(order)
                      : 'Shipping address'}
                  </span>
                </span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>
              {estimatedTax > 0 && (
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span>{formatPrice(estimatedTax)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 font-bold text-brand-dark">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          <aside className="border-l border-gray-300 pl-6">
            <h2 className="font-serif text-2xl font-semibold text-brand-dark">
              Shipping Address
            </h2>
            <div className="mt-2 flex gap-2 text-sm text-gray-600">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-mint" />
              <div>
                <p className="font-medium text-brand-dark">
                  {order?.user?.name || 'Ho Va Ten'}
                </p>
                <p className="mt-1">
                  {shippingAddressToString(order)
                    ? shippingAddressToString(order)
                    : 'So nha, phuong, xa, Tinh'}
                </p>
                <p>0XXXXXXXXX</p>
              </div>
            </div>
          </aside>
        </div>

        <div className="mx-auto mt-10 max-w-lg">
          <Link
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-mint px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-mintHover"
            href={ROUTES.MY_ORDERS}
          >
            <ReceiptText className="h-4 w-4" />
            Your Order Shipping Progress
          </Link>
        </div>
      </section>
    </div>
  )
}

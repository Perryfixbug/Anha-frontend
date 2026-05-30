'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Boxes,
  Clock3,
  Mail,
  Package,
  RefreshCcw,
  ShoppingBag,
  Truck,
  Users,
  WalletCards,
} from 'lucide-react'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import {
  AdminActionCard as ActionCard,
  AdminEmptyState as EmptyState,
  AdminMetricCard as MetricCard,
  AdminPanel as Panel,
} from '@/components/Admin/dashboard'
import { Badge } from '@/components/Badge'
import { ROUTES } from '@/constants/routes'
import { orderModel } from '@/services/models/orderModel'
import { productModel } from '@/services/models/productModel'
import { resellRequestModel } from '@/services/models/resellRequestModel'
import { userModel } from '@/services/models/userModel'
import { Order, Product, ResellRequest, User } from '@/types'
import { normalizeAdminPagination } from '@/utils/admin-pagination'
import { formatPrice } from '@/utils/format-price'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

type OrderStats = {
  completed: number
  missingShipments: number
  revenue: number
  shipping: number
  shippingDistance: number
  shippingFee: number
  shipments: number
  total: number
}

type RevenuePeriod = 'week' | 'month' | 'quarter' | 'year'

const REVENUE_PERIOD_OPTIONS: { label: string; value: RevenuePeriod }[] = [
  { label: '7 ngày', value: 'week' },
  { label: 'Tháng', value: 'month' },
  { label: 'Quý', value: 'quarter' },
  { label: 'Năm', value: 'year' },
]

const emptyStats: OrderStats = {
  completed: 0,
  missingShipments: 0,
  revenue: 0,
  shipping: 0,
  shippingDistance: 0,
  shippingFee: 0,
  shipments: 0,
  total: 0,
}

const getOrderStatusLabel = (status?: string) => {
  if (status === 'pending') return 'Chờ thanh toán'
  if (status === 'confirm') return 'Đã xác nhận'
  if (status === 'shipping') return 'Đang giao'
  if (status === 'done') return 'Hoàn tất'
  if (status === 'failed') return 'Thất bại'
  return status || 'Chưa rõ'
}

const getStatusBadgeType = (
  status?: string,
): 'success' | 'warning' | 'error' => {
  if (status === 'failed') return 'error'
  if (status === 'done') return 'success'
  return 'warning'
}

const formatDate = (value?: string | Date | null) => {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<OrderStats>(emptyStats)
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [resellRequests, setResellRequests] = useState<ResellRequest[]>([])
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>('week')
  const [loading, setLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    setLoading(true)

    const [
      [orderStats],
      [orderPayload],
      [productPayload],
      [userPayload],
      [resellPayload],
    ] = await Promise.all([
      orderModel.getStats(),
      orderModel.getAll({
        limit: 1095,
        page: 1,
        sortBy: 'createdAt',
        order: 'DESC',
      }),
      productModel.getAll({ limit: 6, page: 1 }),
      userModel.getAll({ limit: 6, page: 1 }),
      resellRequestModel.getAll({ limit: 6, page: 1, status: 'pending' }),
    ])

    setStats(orderStats || emptyStats)
    setOrders(normalizeAdminPagination<Order>(orderPayload, 1095).items)
    setProducts(normalizeAdminPagination<Product>(productPayload, 6).items)
    const userPagination = normalizeAdminPagination<User>(userPayload, 6)
    setTotalUsers(userPagination.totalItems)
    setResellRequests(
      normalizeAdminPagination<ResellRequest>(resellPayload, 6).items,
    )
    setLoading(false)
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const lowStockProducts = useMemo(
    () =>
      [...products]
        .sort(
          (first, second) =>
            Number(first.quantity || 0) - Number(second.quantity || 0),
        )
        .slice(0, 4),
    [products],
  )

  const pendingOrders = orders.filter((order) => order.status === 'pending')
  const recentOrders = orders.slice(0, 6)

  return (
    <div className="space-y-8">
      <AdminPageHeader
        actionIcon={<RefreshCcw className="h-4 w-4" />}
        actionLabel={loading ? 'Đang tải' : 'Làm mới'}
        description="Theo dõi doanh thu, đơn hàng, giao hàng và các việc cần xử lý trong hệ thống."
        title="Tổng quan"
        onAction={loadDashboard}
      />

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={WalletCards}
          label="Doanh thu"
          tone="mint"
          value={formatPrice(stats.revenue)}
        />
        <MetricCard
          icon={ShoppingBag}
          label="Đơn hàng"
          tone="blue"
          value={stats.total}
        />
        <MetricCard
          icon={Truck}
          label="Đang giao"
          tone="amber"
          value={stats.shipping}
        />
        <MetricCard
          icon={Users}
          label="Người dùng"
          tone="rose"
          value={totalUsers}
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <ActionCard
          href={ROUTES.ADMIN_ORDERS}
          icon={Clock3}
          label="Đơn chờ xử lý"
          value={pendingOrders.length}
        />
        <ActionCard
          href={ROUTES.ADMIN_RESELL_REQUESTS}
          icon={RefreshCcw}
          label="Resell chờ duyệt"
          value={resellRequests.length}
        />
        <ActionCard
          href={ROUTES.ADMIN_SHIPPING}
          icon={Truck}
          label="Chưa có vận đơn"
          value={stats.missingShipments}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <Panel
          actionHref={ROUTES.ADMIN_ORDERS}
          actionLabel="Xem doanh thu"
          title="Doanh thu"
        >
          <RevenueChart
            orders={orders}
            period={revenuePeriod}
            onPeriodChange={setRevenuePeriod}
          />
        </Panel>

        <Panel
          actionHref={ROUTES.ADMIN_ORDERS}
          actionLabel="Xem trạng thái"
          title="Trạng thái đơn hàng"
        >
          <OrderStatusChart orders={orders} />
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <Panel
          actionHref={ROUTES.ADMIN_ORDERS}
          actionLabel="Xem đơn hàng"
          title="Đơn hàng gần đây"
        >
          <div className="overflow-hidden rounded-md border border-slate-100">
            <table className="w-full min-w-[680px] text-left">
              <thead className="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Đơn hàng</th>
                  <th className="px-5 py-4">Khách hàng</th>
                  <th className="px-5 py-4">Tổng tiền</th>
                  <th className="px-5 py-4">Trạng thái</th>
                  <th className="px-5 py-4">Ngày tạo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="text-sm">
                    <td className="px-5 py-4 font-black text-slate-950">
                      {order.code || order.public_id}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {order.user?.name || order.user?.email || 'Khách hàng'}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {formatPrice(Number(order.totalAmount || 0))}
                    </td>
                    <td className="px-5 py-4">
                      <Badge type={getStatusBadgeType(order.status)}>
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
                {!recentOrders.length && (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm font-bold text-slate-500"
                      colSpan={5}
                    >
                      Chưa có đơn hàng.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          actionHref={ROUTES.ADMIN_PRODUCTS}
          actionLabel="Quản lý sản phẩm"
          title="Sản phẩm cần chú ý"
        >
          <div className="space-y-3">
            {lowStockProducts.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
            {!lowStockProducts.length && (
              <EmptyState text="Chưa có dữ liệu sản phẩm." />
            )}
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Panel
          actionHref={ROUTES.ADMIN_RESELL_REQUESTS}
          actionLabel="Xem resell"
          title="Yêu cầu resell mới"
        >
          <div className="space-y-3">
            {resellRequests.map((request) => (
              <div
                key={request.id}
                className="rounded-md border border-slate-100 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black text-slate-950">
                      {request.code}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-600">
                      {request.product_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {request.customer_name} · {request.customer_phone}
                    </p>
                  </div>
                  <Badge type="warning">Chờ duyệt</Badge>
                </div>
              </div>
            ))}
            {!resellRequests.length && (
              <EmptyState text="Không có yêu cầu resell đang chờ." />
            )}
          </div>
        </Panel>

        <Panel
          actionHref={ROUTES.ADMIN_EMAILS}
          actionLabel="Gửi email"
          title="Tác vụ nhanh"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <QuickLink
              href={ROUTES.ADMIN_PRODUCTS}
              icon={Package}
              label="Thêm sản phẩm"
            />
            <QuickLink
              href={ROUTES.ADMIN_HOME_LAYOUT}
              icon={Boxes}
              label="Sắp xếp trang chủ"
            />
            <QuickLink
              href={ROUTES.ADMIN_VOUCHERS}
              icon={WalletCards}
              label="Tạo voucher"
            />
            <QuickLink
              href={ROUTES.ADMIN_EMAILS}
              icon={Mail}
              label="Broadcast email"
            />
            <QuickLink
              href={ROUTES.ADMIN_USERS}
              icon={Users}
              label={`Người dùng gần đây: ${totalUsers}`}
            />
            <QuickLink
              href={ROUTES.ADMIN_SHIPPING}
              icon={Truck}
              label={`Phí giao: ${formatPrice(stats.shippingFee)}`}
            />
          </div>
        </Panel>
      </section>
    </div>
  )
}

function RevenueChart({
  onPeriodChange,
  orders,
  period,
}: {
  onPeriodChange: (period: RevenuePeriod) => void
  orders: Order[]
  period: RevenuePeriod
}) {
  const series = useMemo(() => {
    const today = new Date()
    const buckets = createRevenueBuckets(today, period)

    orders.forEach((order) => {
      const date = new Date(order.createdAt)
      if (Number.isNaN(date.getTime())) return

      const bucket = buckets.find(
        (item) => date >= item.start && date <= item.end,
      )
      if (!bucket) return
      bucket.revenue += Number(order.totalAmount || 0)
      bucket.orders += 1
    })

    return buckets
  }, [orders, period])

  const maxRevenue = Math.max(...series.map((item) => item.revenue), 1)
  const totalRevenue = series.reduce((sum, item) => sum + item.revenue, 0)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-black text-slate-950">
            {formatPrice(totalRevenue)}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Tổng doanh thu theo kỳ đang chọn
          </p>
        </div>
        <div className="flex rounded-md border border-slate-200 bg-slate-50 p-1">
          {REVENUE_PERIOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              className={`rounded px-3 py-2 text-xs font-black uppercase tracking-wide transition ${
                period === option.value
                  ? 'bg-brand-mint text-white'
                  : 'text-slate-500 hover:bg-white hover:text-slate-900'
              }`}
              type="button"
              onClick={() => onPeriodChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-64 items-end gap-3 rounded-md bg-slate-50 px-4 pb-4 pt-6">
        {series.map((item) => {
          const height = Math.max(
            8,
            Math.round((item.revenue / maxRevenue) * 100),
          )

          return (
            <div
              key={item.key}
              className="flex min-w-0 flex-1 flex-col items-center gap-3"
            >
              <p
                className="h-5 max-w-full truncate text-center text-[11px] font-black text-slate-700"
                title={formatPrice(item.revenue)}
              >
                {formatCompactMoney(item.revenue)}
              </p>
              <div className="flex h-44 w-full items-end">
                <div
                  className="w-full rounded-t-md bg-brand-mint transition-all"
                  style={{ height: `${height}%` }}
                  title={`${item.label}: ${formatPrice(item.revenue)}`}
                />
              </div>
              <div className="text-center">
                <p className="text-[11px] font-black text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1 text-[10px] font-bold text-slate-400">
                  {item.orders} đơn
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function createRevenueBuckets(today: Date, period: RevenuePeriod) {
  if (period === 'week') {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (6 - index))
      const start = startOfDay(date)
      const end = endOfDay(date)

      return {
        end,
        key: start.toISOString(),
        label: new Intl.DateTimeFormat('vi-VN', {
          day: '2-digit',
          month: '2-digit',
        }).format(start),
        orders: 0,
        revenue: 0,
        start,
      }
    })
  }

  if (period === 'month') {
    const quarterStartMonth = Math.floor(today.getMonth() / 3) * 3

    return Array.from({ length: 3 }, (_, index) => {
      const month = quarterStartMonth + index
      const start = startOfDay(new Date(today.getFullYear(), month, 1))
      const end = endOfDay(new Date(today.getFullYear(), month + 1, 0))

      return {
        end,
        key: `month-${month}`,
        label: new Intl.DateTimeFormat('vi-VN', { month: 'short' }).format(
          start,
        ),
        orders: 0,
        revenue: 0,
        start,
      }
    })
  }

  if (period === 'quarter') {
    return Array.from({ length: 4 }, (_, index) => {
      const startMonth = index * 3
      const start = startOfDay(new Date(today.getFullYear(), startMonth, 1))
      const end = endOfDay(new Date(today.getFullYear(), startMonth + 3, 0))

      return {
        end,
        key: `quarter-${index + 1}`,
        label: `Q${index + 1}`,
        orders: 0,
        revenue: 0,
        start,
      }
    })
  }

  if (period === 'year') {
    return Array.from({ length: 3 }, (_, index) => {
      const year = today.getFullYear() - (2 - index)
      const start = startOfDay(new Date(year, 0, 1))
      const end = endOfDay(new Date(year, 11, 31))

      return {
        end,
        key: `year-${year}`,
        label: String(year),
        orders: 0,
        revenue: 0,
        start,
      }
    })
  }

  return Array.from({ length: 12 }, (_, month) => {
    const start = startOfDay(new Date(today.getFullYear(), month, 1))
    const end = endOfDay(new Date(today.getFullYear(), month + 1, 0))

    return {
      end,
      key: `fallback-${month}`,
      label: `T${month + 1}`,
      orders: 0,
      revenue: 0,
      start,
    }
  })
}

function formatCompactMoney(value: number) {
  if (!value) return '0 đ'
  if (Math.abs(value) >= 1_000_000_000) {
    return `${trimCompactNumber(value / 1_000_000_000)} tỷ`
  }
  if (Math.abs(value) >= 1_000_000) {
    return `${trimCompactNumber(value / 1_000_000)} tr`
  }
  if (Math.abs(value) >= 1_000) {
    return `${trimCompactNumber(value / 1_000)}k`
  }
  return `${new Intl.NumberFormat('vi-VN').format(value)} đ`
}

function trimCompactNumber(value: number) {
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: value >= 10 ? 0 : 1,
  }).format(value)
}

function startOfDay(date: Date) {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

function endOfDay(date: Date) {
  const result = new Date(date)
  result.setHours(23, 59, 59, 999)
  return result
}

function OrderStatusChart({ orders }: { orders: Order[] }) {
  const items = useMemo(() => {
    const counts = orders.reduce<Record<string, number>>((result, order) => {
      const key = order.status || 'unknown'
      result[key] = (result[key] || 0) + 1
      return result
    }, {})

    return [
      {
        bg: 'bg-amber-50',
        color: '#D9A441',
        label: 'Chờ thanh toán',
        text: 'text-amber-700',
        value: counts.pending || 0,
      },
      {
        bg: 'bg-blue-50',
        color: '#6A8FBF',
        label: 'Đã xác nhận',
        text: 'text-blue-700',
        value: counts.confirm || 0,
      },
      {
        bg: 'bg-emerald-50',
        color: '#70C9A7',
        label: 'Đang giao',
        text: 'text-emerald-700',
        value: counts.shipping || 0,
      },
      {
        bg: 'bg-lime-50',
        color: '#9BBF72',
        label: 'Hoàn tất',
        text: 'text-lime-700',
        value: counts.done || 0,
      },
      {
        bg: 'bg-rose-50',
        color: '#D96B7A',
        label: 'Thất bại',
        text: 'text-rose-600',
        value: counts.failed || 0,
      },
    ]
  }, [orders])

  const total = items.reduce((sum, item) => sum + item.value, 0)
  const activeItems = items.filter((item) => item.value > 0)
  let cursor = 0
  const gradient =
    total > 0
      ? activeItems
          .map((item) => {
            const start = cursor
            const end = cursor + (item.value / total) * 100
            cursor = end
            return `${item.color} ${start}% ${end}%`
          })
          .join(', ')
      : '#E2E8F0 0% 100%'

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-[150px_1fr] sm:items-center">
        <div
          className="relative mx-auto h-36 w-36 rounded-full"
          style={{ background: `conic-gradient(${gradient})` }}
        >
          <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-white">
            <p className="text-3xl font-black text-slate-950">{total}</p>
            <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">
              đơn
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {activeItems.length ? (
            activeItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-sm font-black text-slate-700">
                    {item.label}
                  </span>
                </div>
                <span className="text-sm font-black text-slate-950">
                  {item.value}
                </span>
              </div>
            ))
          ) : (
            <div className="rounded-md bg-slate-50 px-4 py-3 text-sm font-bold text-slate-500">
              Chưa có đơn
            </div>
          )}
        </div>
      </div>

      <div className="rounded-md bg-slate-50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-black uppercase tracking-wide text-slate-400">
            Phân bố trạng thái
          </p>
          <p className="text-xs font-black text-slate-400">
            {activeItems.length}/{items.length} trạng thái
          </p>
        </div>
        <div className="grid h-28 grid-cols-5 items-end gap-2">
          {items.map((item) => {
            const height = total
              ? Math.max(8, Math.round((item.value / total) * 100))
              : 0

            return (
              <div
                key={item.label}
                className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
              >
                <p className="text-[11px] font-black text-slate-700">
                  {item.value}
                </p>
                <div className="flex h-16 w-full max-w-10 items-end">
                  <div
                    className="w-full rounded-t-md transition-all"
                    style={{
                      backgroundColor: item.value ? item.color : '#E2E8F0',
                      height: `${height}%`,
                    }}
                    title={`${item.label}: ${item.value} đơn`}
                  />
                </div>
                <p className="max-w-full truncate text-[10px] font-bold text-slate-400">
                  {item.label}
                </p>
              </div>
            )
          })}
        </div>
        {!total && <EmptyState text="Chưa có dữ liệu trạng thái." />}
      </div>
    </div>
  )
}

function ProductRow({ product }: { product: Product }) {
  const imageUrl = product.image_url || product.images?.[0]?.image_url

  return (
    <div className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-4 rounded-md border border-slate-100 bg-white px-4 py-3">
      <div className="relative h-16 w-16 overflow-hidden rounded-md bg-slate-100">
        {imageUrl ? (
          <Image
            alt={product.name}
            className="object-cover"
            sizes="64px"
            src={optimizeCloudinaryUrl(imageUrl)}
            fill
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <Package className="h-6 w-6" />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 flex-1 truncate text-sm font-black text-slate-950">
            {product.name}
          </p>
          <p className="shrink-0 pr-1 text-sm font-black text-slate-950">
            {formatPrice(
              Number(product.real_price || product.origin_price || 0),
            )}
          </p>
        </div>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-500">
            {product.category?.name || 'Chưa phân loại'}
          </p>
          <p className="shrink-0 pr-1 text-xs font-bold text-amber-600">
            Còn {Number(product.quantity || 0)}
          </p>
        </div>
      </div>
    </div>
  )
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string
  icon: typeof ShoppingBag
  label: string
}) {
  return (
    <Link
      className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-brand-mint hover:bg-white hover:text-slate-950"
      href={href}
    >
      <Icon className="h-5 w-5 text-brand-mint" />
      {label}
    </Link>
  )
}

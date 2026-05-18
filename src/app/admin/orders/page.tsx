'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Eye,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import { Badge } from '@/components/Badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/Dialog'
import { Table } from '@/components/Table'
import { useAuthContext } from '@/context/auth'
import { orderModel } from '@/services/models/orderModel'
import { Order, ROLE } from '@/types'
import { formatPrice } from '@/utils/format-price'

const PAGE_SIZE = 10

type OrderStatus = 'pending' | 'confirm' | 'shipping' | 'done' | 'failed'
type StatusFilter = 'all' | OrderStatus

const ORDER_STATUSES: { label: string; value: OrderStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirm' },
  { label: 'Shipping', value: 'shipping' },
  { label: 'Completed', value: 'done' },
  { label: 'Failed', value: 'failed' },
]

const formatDate = (value?: Date | string | null) => {
  if (!value) return 'Not updated'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not updated'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

const getStatusLabel = (status?: string) =>
  ORDER_STATUSES.find((item) => item.value === status)?.label ||
  status ||
  'Unknown'

const getCustomerText = (order: Order) =>
  order.user?.name || order.user?.email || 'Unknown customer'

const getOrderItemsText = (order: Order) => {
  const items = order.items || []
  if (!items.length) return 'No items'
  return items
    .map(
      (item) =>
        `${item.product?.name || item.roomset?.name || 'Item'} x${
          item.quantity
        }`,
    )
    .join(', ')
}

const statusBadgeType = (status?: string): 'success' | 'warning' | 'error' => {
  if (status === 'failed') return 'error'
  if (status === 'pending') return 'warning'
  return 'success'
}

export default function AdminOrdersPage() {
  const { user } = useAuthContext()
  const canDelete = user?.role === ROLE.ADMIN
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [submittingOrderId, setSubmittingOrderId] = useState<string | null>(
    null,
  )

  const loadOrders = useCallback(async () => {
    setLoading(true)
    const [data, error] = await orderModel.getAllNoPaginate()
    if (error) {
      toast.error(error.message || 'Could not load orders')
      setOrders([])
    } else {
      setOrders(data || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, statusFilter])

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'all' || order.status === statusFilter
      const searchable = [
        order.code,
        order.public_id,
        order.user?.name,
        order.user?.email,
        order.user?.phone,
        getOrderItemsText(order),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return (
        matchesStatus &&
        (!normalizedSearch || searchable.includes(normalizedSearch))
      )
    })
  }, [orders, searchTerm, statusFilter])

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filteredOrders.slice(start, start + PAGE_SIZE)
  }, [filteredOrders, page])

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE)),
    [filteredOrders.length],
  )

  const stats = useMemo(() => {
    return orders.reduce(
      (result, order) => {
        result.total += 1
        result.revenue += Number(order.totalAmount || 0)
        if (order.status === 'shipping') result.shipping += 1
        if (order.status === 'done') result.completed += 1
        return result
      },
      { completed: 0, revenue: 0, shipping: 0, total: 0 },
    )
  }, [orders])

  const openOrderDetail = useCallback((order: Order) => {
    setSelectedOrder(order)
  }, [])

  const handleUpdateStatus = useCallback(
    async (order: Order, status: OrderStatus) => {
      setSubmittingOrderId(order.public_id)
      const [updatedOrder, error] = await orderModel.update(
        { status },
        order.public_id,
      )
      if (error) {
        toast.error(error.message || 'Could not update order')
      } else {
        toast.success('Order status updated')
        setOrders((current) =>
          current.map((item) =>
            item.public_id === order.public_id
              ? updatedOrder || { ...item, status }
              : item,
          ),
        )
        setSelectedOrder((current) =>
          current?.public_id === order.public_id
            ? updatedOrder || { ...current, status }
            : current,
        )
      }
      setSubmittingOrderId(null)
    },
    [],
  )

  const handleDeleteOrder = useCallback(
    async (order: Order) => {
      if (!canDelete) {
        toast.error('Only admin can delete orders')
        return
      }
      if (!window.confirm(`Delete order ${order.code || order.public_id}?`))
        return

      setSubmittingOrderId(order.public_id)
      const [, error] = await orderModel.delete(order.public_id)
      if (error) {
        toast.error(error.message || 'Could not delete order')
      } else {
        toast.success('Order deleted')
        setOrders((current) =>
          current.filter((item) => item.public_id !== order.public_id),
        )
        setSelectedOrder(null)
      }
      setSubmittingOrderId(null)
    },
    [canDelete],
  )

  const columns = useMemo(
    () => [
      {
        name: 'Order',
        render: (order: Order) => (
          <div className="min-w-[150px] text-left">
            <p className="font-bold text-slate-900">
              {order.code || order.public_id}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {formatDate(order.createdAt)}
            </p>
          </div>
        ),
      },
      {
        name: 'Customer',
        render: (order: Order) => (
          <div className="min-w-[170px] text-left">
            <p className="font-bold text-slate-900">{getCustomerText(order)}</p>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              {order.user?.email || order.user?.phone || 'No contact'}
            </p>
          </div>
        ),
      },
      {
        className: 'max-w-[240px]',
        name: 'Items',
        render: (order: Order) => (
          <p className="max-w-[240px] truncate text-sm font-medium text-slate-600">
            {getOrderItemsText(order)}
          </p>
        ),
      },
      {
        name: 'Total',
        render: (order: Order) => (
          <p className="font-bold text-slate-900">
            {formatPrice(order.totalAmount || 0)}
          </p>
        ),
      },
      {
        name: 'Status',
        render: (order: Order) => (
          <select
            className="w-[150px] rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none transition focus:border-brand-mint disabled:opacity-60"
            disabled={submittingOrderId === order.public_id}
            value={order.status || 'pending'}
            onChange={(event) =>
              handleUpdateStatus(order, event.target.value as OrderStatus)
            }
          >
            {ORDER_STATUSES.map((status) => (
              <option
                key={status.value}
                disabled={
                  status.value === 'pending' && order.status !== 'pending'
                }
                value={status.value}
              >
                {status.label}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'Payment / Actions',
        render: (order: Order) => (
          <div className="flex min-w-[150px] items-center gap-2">
            <Badge
              className="px-2 py-0.5 text-[10px] font-bold"
              type={order.payment_status === 'paid' ? 'success' : 'warning'}
            >
              {order.payment_status || order.payment_method || 'Payment'}
            </Badge>
            <button
              className="p-2 text-slate-400 transition-colors hover:text-brand-mint"
              type="button"
              onClick={() => openOrderDetail(order)}
            >
              <Eye className="h-4 w-4" />
            </button>
            {canDelete && (
              <button
                className="p-2 text-slate-400 transition-colors hover:text-red-500 disabled:opacity-60"
                disabled={submittingOrderId === order.public_id}
                type="button"
                onClick={() => handleDeleteOrder(order)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [
      canDelete,
      handleDeleteOrder,
      handleUpdateStatus,
      openOrderDetail,
      submittingOrderId,
    ],
  )

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <AdminPageHeader
        actionIcon={<RefreshCw className="h-5 w-5 stroke-[2.5px]" />}
        actionLabel={loading ? 'DANG TAI...' : 'LAM MOI'}
        description="Theo doi don hang, trang thai thanh toan va van chuyen."
        title="QUAN LY DON HANG"
        onAction={loadOrders}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          icon={<ShoppingBag className="h-5 w-5" />}
          label="Tong don"
          value={stats.total}
        />
        <AdminMetricCard
          icon={<PackageCheck className="h-5 w-5" />}
          label="Hoan tat"
          value={stats.completed}
        />
        <AdminMetricCard
          icon={<Truck className="h-5 w-5" />}
          label="Dang giao"
          value={stats.shipping}
        />
        <AdminMetricCard label="Doanh thu" value={formatPrice(stats.revenue)} />
      </div>

      <AdminSearchToolbar
        filters={[
          {
            ariaLabel: 'Loc theo trang thai',
            id: 'status-filter',
            value: statusFilter,
            onChange: (value) => setStatusFilter(value as StatusFilter),
            allLabel: 'Tat ca trang thai',
            allValue: 'all',
            options: ORDER_STATUSES.map((status) => ({
              label: status.label,
              value: status.value,
            })),
            widthClassName: 'sm:w-72',
          },
        ]}
        resultCount={filteredOrders.length}
        resultLabel="don hang"
        searchAriaLabel="Tim kiem don hang"
        searchPlaceholder="Tim theo ma don, khach hang, email, san pham..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <AdminTableSection
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      >
        <Table
          columns={columns}
          data={paginatedOrders}
          isFirstLoading={loading}
        />
        {!loading && filteredOrders.length === 0 && (
          <div className="border-t border-slate-100 p-8 text-center text-sm font-medium text-slate-500">
            Khong tim thay don hang phu hop.
          </div>
        )}
      </AdminTableSection>

      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-h-[88vh] max-w-4xl overflow-y-auto rounded-md border-none p-0">
          {selectedOrder && (
            <OrderDetailContent
              canDelete={canDelete}
              order={selectedOrder}
              onDelete={handleDeleteOrder}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminMetricCard({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode
  label: string
  value: number | string
}) {
  return (
    <article className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-xl font-black text-slate-900">{value}</p>
        </div>
        {icon && (
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-mint/10 text-brand-mint">
            {icon}
          </div>
        )}
      </div>
    </article>
  )
}

function OrderDetailContent({
  canDelete,
  order,
  onDelete,
  onUpdateStatus,
}: {
  canDelete: boolean
  order: Order
  onDelete: (order: Order) => void
  onUpdateStatus: (order: Order, status: OrderStatus) => void
}) {
  return (
    <div>
      <DialogHeader className="border-b border-slate-100 px-8 py-6">
        <DialogTitle className="text-xl font-black uppercase tracking-tight text-slate-900">
          {order.code || order.public_id}
        </DialogTitle>
        <p className="text-sm font-medium text-slate-500">
          {formatDate(order.createdAt)}
        </p>
      </DialogHeader>

      <div className="space-y-5 p-8">
        <section className="grid gap-3 md:grid-cols-4">
          <InfoTile label="Khach hang" value={getCustomerText(order)} />
          <InfoTile
            label="Tong tien"
            value={formatPrice(order.totalAmount || 0)}
          />
          <InfoTile
            label="Thanh toan"
            value={order.payment_status || order.payment_method || 'Payment'}
          />
          <InfoTile label="Ngay tao" value={formatDate(order.createdAt)} />
        </section>

        <section className="rounded-md border border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">
                Trang thai xu ly
              </h3>
              <div className="mt-2">
                <Badge
                  className="px-2 py-0.5 text-[10px] font-bold"
                  type={statusBadgeType(order.status)}
                >
                  {getStatusLabel(order.status)}
                </Badge>
              </div>
            </div>
            <select
              className="h-11 rounded-md border border-slate-100 bg-slate-50 px-4 text-sm font-bold text-slate-700 outline-none transition focus:border-brand-mint"
              value={order.status || 'pending'}
              onChange={(event) =>
                onUpdateStatus(order, event.target.value as OrderStatus)
              }
            >
              {ORDER_STATUSES.map((status) => (
                <option
                  key={status.value}
                  disabled={
                    status.value === 'pending' && order.status !== 'pending'
                  }
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="rounded-md border border-slate-200 p-4">
          <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">
            San pham
          </h3>
          <div className="mt-3 divide-y divide-slate-100">
            {(order.items || []).map((item) => {
              const name = item.product?.name || item.roomset?.name || 'Item'
              const image =
                item.product?.image_url ||
                item.product?.images?.[0]?.image_url ||
                item.roomset?.images?.[0]?.image_url ||
                '/placeholder.webp'
              return (
                <div
                  key={item.id}
                  className="flex gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <img
                    alt={name}
                    className="h-16 w-16 rounded-md object-cover"
                    src={image}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {name}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      So luong: {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatPrice(
                      Number(item.origin_price || 0) * item.quantity,
                    )}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {canDelete && (
          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              className="inline-flex h-11 items-center gap-2 rounded-md border border-red-100 px-4 text-sm font-bold text-red-500 transition hover:bg-red-50"
              type="button"
              onClick={() => onDelete(order)}
            >
              <Trash2 className="h-4 w-4" />
              Xoa don hang
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
      <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-bold text-slate-900">
        {value}
      </p>
    </div>
  )
}

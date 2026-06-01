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
import {
  ADMIN_PAGE_SIZE,
  getAdminTotalPages,
  normalizeAdminPagination,
} from '@/utils/admin-pagination'
import { formatPrice } from '@/utils/format-price'
import { getOrderItemImage, getOrderItemName } from '@/utils/order-item-display'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const PAGE_SIZE = ADMIN_PAGE_SIZE

type OrderStatus = 'pending' | 'confirm' | 'shipping' | 'done' | 'failed'
type StatusFilter = 'all' | OrderStatus

const ORDER_STATUSES: { label: string; value: OrderStatus }[] = [
  { label: 'Chờ xử lý', value: 'pending' },
  { label: 'Đã xác nhận', value: 'confirm' },
  { label: 'Đang giao', value: 'shipping' },
  { label: 'Hoàn tất', value: 'done' },
  { label: 'Thất bại', value: 'failed' },
]

const formatDate = (value?: Date | string | null) => {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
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
  'Không rõ'

const getCustomerText = (order: Order) =>
  order.user?.name || order.user?.email || 'Khách hàng không rõ'

const getOrderItemsText = (order: Order) => {
  const items = order.items || []
  if (!items.length) return 'Không có sản phẩm'
  return items
    .map((item) => `${getOrderItemName(item)} x${item.quantity}`)
    .join(', ')
}

const statusBadgeType = (status?: string): 'success' | 'warning' | 'error' => {
  if (status === 'failed') return 'error'
  if (status === 'pending') return 'warning'
  return 'success'
}

const getPaymentLabel = (status?: string, method?: string) => {
  const normalized = String(status || method || '').toLowerCase()
  if (
    normalized === 'paid' ||
    normalized === 'success' ||
    normalized === 'completed'
  ) {
    return 'Đã thanh toán'
  }
  if (normalized === 'pending') return 'Chờ thanh toán'
  if (normalized === 'failed') return 'Thanh toán lỗi'
  if (normalized === 'cash' || normalized === 'cod')
    return 'Thanh toán khi nhận'
  return status || method || 'Thanh toán'
}

export default function AdminOrdersPage() {
  const { user } = useAuthContext()
  const canDelete = user?.role === ROLE.ADMIN
  const [orders, setOrders] = useState<Order[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [stats, setStats] = useState({
    completed: 0,
    revenue: 0,
    shipping: 0,
    total: 0,
  })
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
    const [data, error] = await orderModel.getAll({
      limit: PAGE_SIZE,
      page,
      search: searchTerm || undefined,
      sortBy: 'createdAt',
      order: 'DESC',
      status: statusFilter === 'all' ? undefined : statusFilter,
    })
    if (error) {
      toast.error(error.message || 'Không thể tải đơn hàng')
      setOrders([])
      setTotalItems(0)
    } else {
      const pagination = normalizeAdminPagination<Order>(data, PAGE_SIZE)
      setOrders(pagination.items)
      setTotalItems(pagination.totalItems)
    }
    setLoading(false)
  }, [page, searchTerm, statusFilter])

  const loadStats = useCallback(async () => {
    const [data] = await orderModel.getStats()
    if (data) {
      setStats({
        completed: data.completed || 0,
        revenue: data.revenue || 0,
        shipping: data.shipping || 0,
        total: data.total || 0,
      })
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, statusFilter])

  const totalPages = getAdminTotalPages(totalItems, PAGE_SIZE)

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
        toast.error(error.message || 'Không thể cập nhật đơn hàng')
      } else {
        toast.success('Đã cập nhật trạng thái đơn hàng')
        loadOrders()
        loadStats()
        setSelectedOrder((current) =>
          current?.public_id === order.public_id
            ? updatedOrder || { ...current, status }
            : current,
        )
      }
      setSubmittingOrderId(null)
    },
    [loadOrders, loadStats],
  )

  const handleDeleteOrder = useCallback(
    async (order: Order) => {
      if (!canDelete) {
        toast.error('Chỉ quản trị viên được xóa đơn hàng')
        return
      }
      if (!window.confirm(`Xóa đơn hàng ${order.code || order.public_id}?`))
        return

      setSubmittingOrderId(order.public_id)
      const [, error] = await orderModel.delete(order.public_id)
      if (error) {
        toast.error(error.message || 'Không thể xóa đơn hàng')
      } else {
        toast.success('Đã xóa đơn hàng')
        loadOrders()
        loadStats()
        setSelectedOrder(null)
      }
      setSubmittingOrderId(null)
    },
    [canDelete, loadOrders, loadStats],
  )

  const columns = useMemo(
    () => [
      {
        width: '12%',
        name: 'Đơn hàng',
        render: (order: Order) => (
          <div className="text-left">
            <p className="truncate font-bold text-slate-900">
              {order.code || order.public_id}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {formatDate(order.createdAt)}
            </p>
          </div>
        ),
      },
      {
        width: '18%',
        name: 'Khách hàng',
        render: (order: Order) => (
          <div className="text-left">
            <p className="truncate font-bold text-slate-900">
              {getCustomerText(order)}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              {order.user?.email || order.user?.phone || 'Chưa có liên hệ'}
            </p>
          </div>
        ),
      },
      {
        className: 'min-w-0',
        width: '20%',
        name: 'Sản phẩm',
        render: (order: Order) => (
          <p className="max-w-[360px] truncate text-sm font-medium text-slate-600">
            {getOrderItemsText(order)}
          </p>
        ),
      },
      {
        width: '14%',
        name: 'Tổng tiền',
        render: (order: Order) => (
          <p className="truncate font-bold text-slate-900">
            {formatPrice(order.totalAmount || 0)}
          </p>
        ),
      },
      {
        width: '14%',
        name: 'Trạng thái',
        render: (order: Order) => (
          <select
            className="min-w-[118px] rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none transition focus:border-brand-mint disabled:opacity-60"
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
        width: '22%',
        name: 'Thanh toán / Thao tác',
        render: (order: Order) => (
          <div className="flex items-center justify-end gap-1">
            <Badge
              className="px-2 py-0.5 text-[10px] font-bold"
              type={order.payment_status === 'paid' ? 'success' : 'warning'}
            >
              {getPaymentLabel(order.payment_status, order.payment_method)}
            </Badge>
            <button
              className="p-1.5 text-slate-400 transition-colors hover:text-brand-mint"
              type="button"
              onClick={() => openOrderDetail(order)}
            >
              <Eye className="h-4 w-4" />
            </button>
            {canDelete && (
              <button
                className="p-1.5 text-slate-400 transition-colors hover:text-red-500 disabled:opacity-60"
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
        actionLabel={loading ? 'ĐANG TẢI...' : 'LÀM MỚI'}
        description="Theo dõi đơn hàng, trạng thái thanh toán và vận chuyển."
        title="QUẢN LÝ ĐƠN HÀNG"
        onAction={loadOrders}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          icon={<ShoppingBag className="h-5 w-5" />}
          label="Tổng đơn"
          value={stats.total}
        />
        <AdminMetricCard
          icon={<PackageCheck className="h-5 w-5" />}
          label="Hoàn tất"
          value={stats.completed}
        />
        <AdminMetricCard
          icon={<Truck className="h-5 w-5" />}
          label="Đang giao"
          value={stats.shipping}
        />
        <AdminMetricCard label="Doanh thu" value={formatPrice(stats.revenue)} />
      </div>

      <AdminSearchToolbar
        filters={[
          {
            ariaLabel: 'Lọc theo trạng thái',
            id: 'status-filter',
            value: statusFilter,
            onChange: (value) => setStatusFilter(value as StatusFilter),
            allLabel: 'Tất cả trạng thái',
            allValue: 'all',
            options: ORDER_STATUSES.map((status) => ({
              label: status.label,
              value: status.value,
            })),
            widthClassName: 'sm:w-72',
          },
        ]}
        resultCount={totalItems}
        resultLabel="đơn hàng"
        searchAriaLabel="Tìm kiếm đơn hàng"
        searchPlaceholder="Tìm theo mã đơn, khách hàng, email, sản phẩm..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <AdminTableSection
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      >
        <Table
          compact
          className="table-fixed"
          columns={columns}
          data={orders}
          isFirstLoading={loading}
        />
        {!loading && orders.length === 0 && (
          <div className="border-t border-slate-100 p-8 text-center text-sm font-medium text-slate-500">
            Không tìm thấy đơn hàng phù hợp.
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
          <InfoTile label="Khách hàng" value={getCustomerText(order)} />
          <InfoTile
            label="Tổng tiền"
            value={formatPrice(order.totalAmount || 0)}
          />
          <InfoTile
            label="Thanh toán"
            value={order.payment_status || order.payment_method || 'Thanh toán'}
          />
          <InfoTile label="Ngày tạo" value={formatDate(order.createdAt)} />
        </section>

        <section className="rounded-md border border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">
                Trạng thái xử lý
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
            Sản phẩm
          </h3>
          <div className="mt-3 divide-y divide-slate-100">
            {(order.items || []).map((item) => {
              const name = getOrderItemName(item)
              const image = getOrderItemImage(item)
              return (
                <div
                  key={item.id}
                  className="flex gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <img
                    alt={name}
                    className="h-16 w-16 rounded-md object-cover"
                    src={optimizeCloudinaryUrl(image)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {name}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Số lượng: {item.quantity}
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
              Xóa đơn hàng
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

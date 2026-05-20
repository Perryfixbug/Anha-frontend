'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Eye,
  MapPin,
  PackageCheck,
  RefreshCw,
  Route,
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
import { orderModel } from '@/services/models/orderModel'
import { Order } from '@/types'
import {
  ADMIN_PAGE_SIZE,
  getAdminTotalPages,
  normalizeAdminPagination,
} from '@/utils/admin-pagination'
import { formatPrice } from '@/utils/format-price'

const PAGE_SIZE = ADMIN_PAGE_SIZE

type ShippingStatus = 'pending' | 'confirm' | 'shipping' | 'done' | 'failed'
type ShippingFilter = 'all' | 'missing' | ShippingStatus

const SHIPPING_FILTERS: { label: string; value: ShippingFilter }[] = [
  { label: 'Tất cả vận đơn', value: 'all' },
  { label: 'Chưa có vận chuyển', value: 'missing' },
  { label: 'Chờ xử lý', value: 'pending' },
  { label: 'Đã xác nhận', value: 'confirm' },
  { label: 'Đang giao', value: 'shipping' },
  { label: 'Đã giao', value: 'done' },
  { label: 'Thất bại', value: 'failed' },
]

const SHIPPING_STATUSES: { label: string; value: ShippingStatus }[] = [
  { label: 'Chờ xử lý', value: 'pending' },
  { label: 'Đã xác nhận', value: 'confirm' },
  { label: 'Đang giao', value: 'shipping' },
  { label: 'Đã giao', value: 'done' },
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
  SHIPPING_STATUSES.find((item) => item.value === status)?.label ||
  status ||
  'Không rõ'

const statusBadgeType = (status?: string): 'success' | 'warning' | 'error' => {
  if (status === 'failed') return 'error'
  if (status === 'pending') return 'warning'
  return 'success'
}

const getCustomerText = (order: Order) =>
  order.user?.name || order.user?.email || 'Khách hàng không rõ'

const getShippingAddress = (order: Order) =>
  [
    order.shipping?.specific,
    order.shipping?.ward,
    order.shipping?.district,
    order.shipping?.city,
  ]
    .filter(Boolean)
    .join(', ')

export default function AdminShippingPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [stats, setStats] = useState({
    delivered: 0,
    distance: 0,
    fee: 0,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<ShippingFilter>('all')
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
      shipping: statusFilter === 'missing' ? 'missing' : undefined,
      sortBy: 'createdAt',
      order: 'DESC',
      status:
        statusFilter === 'all' || statusFilter === 'missing'
          ? undefined
          : statusFilter,
    })
    if (error) {
      toast.error(error.message || 'Không thể tải vận đơn')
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
        delivered: data.completed || 0,
        distance: data.shippingDistance || 0,
        fee: data.shippingFee || 0,
        total: data.shipments || 0,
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

  const handleUpdateStatus = useCallback(
    async (order: Order, status: ShippingStatus) => {
      setSubmittingOrderId(order.public_id)
      const [updatedOrder, error] = await orderModel.update(
        { status },
        order.public_id,
      )
      if (error) {
        toast.error(error.message || 'Không thể cập nhật trạng thái giao hàng')
      } else {
        toast.success('Đã cập nhật trạng thái giao hàng')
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

  const columns = useMemo(
    () => [
      {
        name: 'Đơn hàng',
        render: (order: Order) => (
          <div className="min-w-[140px] text-left">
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
        name: 'Người nhận',
        render: (order: Order) => (
          <div className="min-w-[170px] text-left">
            <p className="font-bold text-slate-900">
              {order.shipping?.receiver_name || getCustomerText(order)}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              {order.shipping?.receiver_phone ||
                order.user?.phone ||
                order.user?.email ||
                'Chưa có liên hệ'}
            </p>
          </div>
        ),
      },
      {
        className: 'max-w-[260px]',
        name: 'Điểm đến',
        render: (order: Order) => (
          <p className="max-w-[260px] truncate text-sm font-medium text-slate-600">
            {getShippingAddress(order) || 'Chưa có dữ liệu giao hàng'}
          </p>
        ),
      },
      {
        name: 'Phí / Khoảng cách',
        render: (order: Order) => (
          <div className="min-w-[130px] text-left">
            <p className="font-bold text-slate-900">
              {formatPrice(order.shipping?.fee || 0)}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-500">
              {order.shipping?.distance_km
                ? `${Math.round(order.shipping.distance_km)} km`
                : 'Chưa có khoảng cách'}
            </p>
          </div>
        ),
      },
      {
        name: 'Dự kiến giao',
        render: (order: Order) => (
          <p className="min-w-[120px] text-sm font-semibold text-slate-700">
            {formatDate(order.shipping?.estimate_ship_date)}
          </p>
        ),
      },
      {
        name: 'Trạng thái',
        render: (order: Order) => (
          <select
            className="w-[145px] rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none transition focus:border-brand-mint disabled:opacity-60"
            disabled={submittingOrderId === order.public_id}
            value={order.status || 'pending'}
            onChange={(event) =>
              handleUpdateStatus(order, event.target.value as ShippingStatus)
            }
          >
            {SHIPPING_STATUSES.map((status) => (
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
        name: 'Thao tác',
        render: (order: Order) => (
          <button
            className="p-2 text-slate-400 transition-colors hover:text-brand-mint"
            type="button"
            onClick={() => setSelectedOrder(order)}
          >
            <Eye className="h-4 w-4" />
          </button>
        ),
      },
    ],
    [handleUpdateStatus, submittingOrderId],
  )

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <AdminPageHeader
        actionIcon={<RefreshCw className="h-5 w-5 stroke-[2.5px]" />}
        actionLabel={loading ? 'ĐANG TẢI...' : 'LÀM MỚI'}
        description="Theo dõi phí giao hàng, địa chỉ nhận, khoảng cách và ngày giao dự kiến."
        title="QUẢN LÝ GIAO HÀNG"
        onAction={loadOrders}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          icon={<Truck className="h-5 w-5" />}
          label="Vận đơn"
          value={stats.total}
        />
        <AdminMetricCard
          icon={<Route className="h-5 w-5" />}
          label="Tổng km"
          value={`${Math.round(stats.distance)} km`}
        />
        <AdminMetricCard
          icon={<PackageCheck className="h-5 w-5" />}
          label="Đã giao"
          value={stats.delivered}
        />
        <AdminMetricCard
          icon={<MapPin className="h-5 w-5" />}
          label="Phí giao"
          value={formatPrice(stats.fee)}
        />
      </div>

      <AdminSearchToolbar
        filters={[
          {
            ariaLabel: 'Lọc theo trạng thái giao hàng',
            id: 'shipping-status-filter',
            value: statusFilter,
            onChange: (value) => setStatusFilter(value as ShippingFilter),
            allLabel: 'Tất cả vận đơn',
            allValue: 'all',
            options: SHIPPING_FILTERS.filter(
              (filter) => filter.value !== 'all',
            ),
            widthClassName: 'sm:w-72',
          },
        ]}
        resultCount={totalItems}
        resultLabel="vận đơn"
        searchAriaLabel="Tìm kiếm vận đơn"
        searchPlaceholder="Tìm theo mã đơn, người nhận, điện thoại, địa chỉ..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <AdminTableSection
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      >
        <Table columns={columns} data={orders} isFirstLoading={loading} />
        {!loading && orders.length === 0 && (
          <div className="border-t border-slate-100 p-8 text-center text-sm font-medium text-slate-500">
            Không tìm thấy vận đơn phù hợp.
          </div>
        )}
      </AdminTableSection>

      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto rounded-md border-none p-0">
          {selectedOrder && (
            <ShippingDetailContent
              order={selectedOrder}
              submitting={submittingOrderId === selectedOrder.public_id}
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

function ShippingDetailContent({
  order,
  submitting,
  onUpdateStatus,
}: {
  order: Order
  submitting: boolean
  onUpdateStatus: (order: Order, status: ShippingStatus) => void
}) {
  return (
    <div>
      <DialogHeader className="border-b border-slate-100 px-8 py-6">
        <DialogTitle className="text-xl font-black uppercase tracking-tight text-slate-900">
          {order.code || order.public_id}
        </DialogTitle>
        <p className="text-sm font-medium text-slate-500">
          {getShippingAddress(order) || 'Chưa có dữ liệu giao hàng'}
        </p>
      </DialogHeader>

      <div className="space-y-5 p-8">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <InfoTile
            label="Người nhận"
            value={order.shipping?.receiver_name || getCustomerText(order)}
          />
          <InfoTile
            label="Điện thoại"
            value={
              order.shipping?.receiver_phone ||
              order.user?.phone ||
              'Chưa cập nhật'
            }
          />
          <InfoTile
            label="Phí giao"
            value={formatPrice(order.shipping?.fee || 0)}
          />
          <InfoTile
            label="Khoảng cách"
            value={
              order.shipping?.distance_km
                ? `${Math.round(order.shipping.distance_km)} km`
                : 'Chưa cập nhật'
            }
          />
        </section>

        <section className="rounded-md border border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">
                Trạng thái giao hàng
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
              className="h-11 rounded-md border border-slate-100 bg-slate-50 px-4 text-sm font-bold text-slate-700 outline-none transition focus:border-brand-mint disabled:opacity-60"
              disabled={submitting}
              value={order.status || 'pending'}
              onChange={(event) =>
                onUpdateStatus(order, event.target.value as ShippingStatus)
              }
            >
              {SHIPPING_STATUSES.map((status) => (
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
            Thông tin giao hàng
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <InfoTile
              label="Địa chỉ"
              value={getShippingAddress(order) || 'Chưa cập nhật'}
            />
            <InfoTile
              label="Ngày giao dự kiến"
              value={formatDate(order.shipping?.estimate_ship_date)}
            />
            <InfoTile
              label="Mã tỉnh/thành"
              value={String(order.shipping?.province_id || 'Chưa cập nhật')}
            />
            <InfoTile
              label="Mã quận/huyện"
              value={String(order.shipping?.district_id || 'Chưa cập nhật')}
            />
            <InfoTile
              label="Mã phường/xã"
              value={order.shipping?.ward_code || 'Chưa cập nhật'}
            />
            <InfoTile label="Mã đơn hàng" value={order.public_id} />
          </div>
        </section>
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

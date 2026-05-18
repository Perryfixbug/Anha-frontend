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
import { formatPrice } from '@/utils/format-price'

const PAGE_SIZE = 10

type ShippingStatus = 'pending' | 'confirm' | 'shipping' | 'done' | 'failed'
type ShippingFilter = 'all' | 'missing' | ShippingStatus

const SHIPPING_FILTERS: { label: string; value: ShippingFilter }[] = [
  { label: 'All shipments', value: 'all' },
  { label: 'Missing shipping', value: 'missing' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirm' },
  { label: 'Shipping', value: 'shipping' },
  { label: 'Delivered', value: 'done' },
  { label: 'Failed', value: 'failed' },
]

const SHIPPING_STATUSES: { label: string; value: ShippingStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirm' },
  { label: 'Shipping', value: 'shipping' },
  { label: 'Delivered', value: 'done' },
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
  SHIPPING_STATUSES.find((item) => item.value === status)?.label ||
  status ||
  'Unknown'

const statusBadgeType = (status?: string): 'success' | 'warning' | 'error' => {
  if (status === 'failed') return 'error'
  if (status === 'pending') return 'warning'
  return 'success'
}

const getCustomerText = (order: Order) =>
  order.user?.name || order.user?.email || 'Unknown customer'

const getShippingAddress = (order: Order) =>
  [
    order.shipping?.specific,
    order.shipping?.ward,
    order.shipping?.district,
    order.shipping?.city,
  ]
    .filter(Boolean)
    .join(', ')

const getSearchText = (order: Order) =>
  [
    order.code,
    order.public_id,
    order.user?.name,
    order.user?.email,
    order.user?.phone,
    order.shipping?.receiver_name,
    order.shipping?.receiver_phone,
    getShippingAddress(order),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

export default function AdminShippingPage() {
  const [orders, setOrders] = useState<Order[]>([])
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
    const [data, error] = await orderModel.getAllNoPaginate()
    if (error) {
      toast.error(error.message || 'Could not load shipments')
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
        statusFilter === 'all' ||
        (statusFilter === 'missing'
          ? !order.shipping
          : order.status === statusFilter)
      const matchesSearch =
        !normalizedSearch || getSearchText(order).includes(normalizedSearch)

      return matchesStatus && matchesSearch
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
        if (order.shipping) {
          result.total += 1
          result.fee += Number(order.shipping.fee || 0)
          result.distance += Number(order.shipping.distance_km || 0)
        } else {
          result.missing += 1
        }

        if (order.status === 'shipping') result.shipping += 1
        if (order.status === 'done') result.delivered += 1

        return result
      },
      { delivered: 0, distance: 0, fee: 0, missing: 0, shipping: 0, total: 0 },
    )
  }, [orders])

  const handleUpdateStatus = async (order: Order, status: ShippingStatus) => {
    setSubmittingOrderId(order.public_id)
    const [updatedOrder, error] = await orderModel.update(
      { status },
      order.public_id,
    )
    if (error) {
      toast.error(error.message || 'Could not update shipping status')
    } else {
      toast.success('Shipping status updated')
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
  }

  const columns = useMemo(
    () => [
      {
        name: 'Order',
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
        name: 'Receiver',
        render: (order: Order) => (
          <div className="min-w-[170px] text-left">
            <p className="font-bold text-slate-900">
              {order.shipping?.receiver_name || getCustomerText(order)}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              {order.shipping?.receiver_phone ||
                order.user?.phone ||
                order.user?.email ||
                'No contact'}
            </p>
          </div>
        ),
      },
      {
        className: 'max-w-[260px]',
        name: 'Destination',
        render: (order: Order) => (
          <p className="max-w-[260px] truncate text-sm font-medium text-slate-600">
            {getShippingAddress(order) || 'No shipping data'}
          </p>
        ),
      },
      {
        name: 'Fee / Distance',
        render: (order: Order) => (
          <div className="min-w-[130px] text-left">
            <p className="font-bold text-slate-900">
              {formatPrice(order.shipping?.fee || 0)}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-500">
              {order.shipping?.distance_km
                ? `${Math.round(order.shipping.distance_km)} km`
                : 'No distance'}
            </p>
          </div>
        ),
      },
      {
        name: 'ETA',
        render: (order: Order) => (
          <p className="min-w-[120px] text-sm font-semibold text-slate-700">
            {formatDate(order.shipping?.estimate_ship_date)}
          </p>
        ),
      },
      {
        name: 'Status',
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
        name: 'Actions',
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
    [submittingOrderId],
  )

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <AdminPageHeader
        actionIcon={<RefreshCw className="h-5 w-5 stroke-[2.5px]" />}
        actionLabel={loading ? 'DANG TAI...' : 'LAM MOI'}
        description="Theo doi phi giao hang, dia chi nhan, khoang cach va ngay giao du kien."
        title="QUAN LY GIAO HANG"
        onAction={loadOrders}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          icon={<Truck className="h-5 w-5" />}
          label="Van don"
          value={stats.total}
        />
        <AdminMetricCard
          icon={<Route className="h-5 w-5" />}
          label="Tong km"
          value={`${Math.round(stats.distance)} km`}
        />
        <AdminMetricCard
          icon={<PackageCheck className="h-5 w-5" />}
          label="Da giao"
          value={stats.delivered}
        />
        <AdminMetricCard
          icon={<MapPin className="h-5 w-5" />}
          label="Phi giao"
          value={formatPrice(stats.fee)}
        />
      </div>

      <AdminSearchToolbar
        filters={[
          {
            ariaLabel: 'Loc theo trang thai giao hang',
            id: 'shipping-status-filter',
            value: statusFilter,
            onChange: (value) => setStatusFilter(value as ShippingFilter),
            allLabel: 'All shipments',
            allValue: 'all',
            options: SHIPPING_FILTERS.filter(
              (filter) => filter.value !== 'all',
            ),
            widthClassName: 'sm:w-72',
          },
        ]}
        resultCount={filteredOrders.length}
        resultLabel="van don"
        searchAriaLabel="Tim kiem van don"
        searchPlaceholder="Tim theo ma don, nguoi nhan, dien thoai, dia chi..."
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
            Khong tim thay van don phu hop.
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
          {getShippingAddress(order) || 'No shipping data'}
        </p>
      </DialogHeader>

      <div className="space-y-5 p-8">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <InfoTile
            label="Nguoi nhan"
            value={order.shipping?.receiver_name || getCustomerText(order)}
          />
          <InfoTile
            label="Dien thoai"
            value={
              order.shipping?.receiver_phone ||
              order.user?.phone ||
              'Not updated'
            }
          />
          <InfoTile
            label="Phi giao"
            value={formatPrice(order.shipping?.fee || 0)}
          />
          <InfoTile
            label="Khoang cach"
            value={
              order.shipping?.distance_km
                ? `${Math.round(order.shipping.distance_km)} km`
                : 'Not updated'
            }
          />
        </section>

        <section className="rounded-md border border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">
                Trang thai giao hang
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
            Thong tin giao hang
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <InfoTile
              label="Dia chi"
              value={getShippingAddress(order) || 'Not updated'}
            />
            <InfoTile
              label="Ngay giao du kien"
              value={formatDate(order.shipping?.estimate_ship_date)}
            />
            <InfoTile
              label="Province ID"
              value={String(order.shipping?.province_id || 'Not updated')}
            />
            <InfoTile
              label="District ID"
              value={String(order.shipping?.district_id || 'Not updated')}
            />
            <InfoTile
              label="Ward code"
              value={order.shipping?.ward_code || 'Not updated'}
            />
            <InfoTile label="Ma order" value={order.public_id} />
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

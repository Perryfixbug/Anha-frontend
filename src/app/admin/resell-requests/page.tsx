'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Eye, Mail, XCircle } from 'lucide-react'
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
import { resellRequestModel } from '@/services/models/resellRequestModel'
import { ResellRequest, ResellRequestStatus, ResellRequestType } from '@/types'
import {
  ADMIN_PAGE_SIZE,
  getAdminTotalPages,
  normalizeAdminPagination,
} from '@/utils/admin-pagination'
import { formatPrice } from '@/utils/format-price'

const PAGE_SIZE = ADMIN_PAGE_SIZE

type StatusFilter = 'all' | ResellRequestStatus

const STATUS_OPTIONS: { label: string; value: ResellRequestStatus }[] = [
  { label: 'Chờ duyệt', value: 'pending' },
  { label: 'Đã báo giá', value: 'approved' },
  { label: 'Admin từ chối', value: 'rejected' },
  { label: 'Khách đồng ý', value: 'customer_accepted' },
  { label: 'Khách từ chối', value: 'customer_declined' },
]

const PHOTO_FIELDS = [
  { label: 'Mặt trước', key: 'front_photo_url' },
  { label: 'Mặt sau', key: 'back_photo_url' },
  { label: 'Bên trái', key: 'left_photo_url' },
  { label: 'Bên phải', key: 'right_photo_url' },
] as const

const inputClass =
  'w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-mint'

const formatDate = (value?: string | null) => {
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

const formatVndText = (value?: string | number | null) => {
  if (value === null || value === undefined || value === '') return ''
  const number = Number(value)
  if (!Number.isFinite(number)) return ''
  return `${new Intl.NumberFormat('vi-VN').format(number)} VNĐ`
}

const getTypeLabel = (type: ResellRequestType) =>
  type === 'trade_in' ? 'Thu cũ đổi mới' : 'Bán lại'

const getStatusLabel = (status: ResellRequestStatus) =>
  STATUS_OPTIONS.find((item) => item.value === status)?.label || status

const getStatusBadgeType = (
  status: ResellRequestStatus,
): 'success' | 'warning' | 'error' => {
  if (status === 'rejected' || status === 'customer_declined') return 'error'
  if (status === 'pending' || status === 'approved') return 'warning'
  return 'success'
}

const getSubmitButtonLabel = (
  submitting: boolean,
  canSubmitReview: boolean,
) => {
  if (submitting) return 'Đang gửi...'
  if (canSubmitReview) return 'Gửi phản hồi'
  return 'Đã phản hồi'
}

const getPickupEstimateLabel = (
  calculatingPickup: boolean,
  estimatePickupAt?: string,
) => {
  if (calculatingPickup) return 'Đang tự tính...'
  if (estimatePickupAt) return formatDate(estimatePickupAt)
  return 'Chưa cập nhật'
}

const getDefaultSubject = (
  request: ResellRequest,
  status: ResellRequestStatus,
) => {
  if (status === 'rejected') {
    return `Anhà chưa thể duyệt yêu cầu ${request.code}`
  }
  return request.type === 'trade_in'
    ? `Anhà đã báo giá yêu cầu thu cũ đổi mới ${request.code}`
    : `Anhà đã báo giá yêu cầu bán lại ${request.code}`
}

const getDefaultMessage = (
  request: ResellRequest,
  status: ResellRequestStatus,
  price: string,
) => {
  if (status === 'rejected') {
    return `Chào ${request.customer_name},\n\nCảm ơn bạn đã gửi yêu cầu ${request.code} cho sản phẩm ${request.product_name}. Sau khi xem xét thông tin và hình ảnh, hiện tại Anhà chưa thể tiếp nhận yêu cầu này.\n\nNếu bạn có sản phẩm khác phù hợp hơn, Anhà rất sẵn lòng hỗ trợ.`
  }

  const label =
    request.type === 'trade_in'
      ? 'số tiền bạn cần thanh toán khi thu cũ đổi mới'
      : 'mức giá Anhà đề xuất mua lại'

  return `Chào ${request.customer_name},\n\nAnhà đã duyệt yêu cầu ${
    request.code
  } cho sản phẩm ${request.product_name}. ${label} là ${
    price || 'chưa cập nhật'
  }.\n\nVui lòng vào Profile > Resell requests để xem phí vận chuyển, ngày dự kiến đến lấy hàng và xác nhận đồng ý hoặc từ chối offer này.`
}

export default function AdminResellRequestsPage() {
  const [requests, setRequests] = useState<ResellRequest[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [page, setPage] = useState(1)
  const [selectedRequest, setSelectedRequest] = useState<ResellRequest | null>(
    null,
  )
  const [reviewStatus, setReviewStatus] =
    useState<ResellRequestStatus>('approved')
  const [adminPrice, setAdminPrice] = useState('')
  const [shippingFee, setShippingFee] = useState('')
  const [estimatePickupAt, setEstimatePickupAt] = useState('')
  const [adminNote, setAdminNote] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [calculatingPickup, setCalculatingPickup] = useState(false)

  const loadRequests = useCallback(async () => {
    setLoading(true)
    const [data, error] = await resellRequestModel.getAll({
      limit: PAGE_SIZE,
      page,
      search: searchTerm || undefined,
      sortBy: 'createdAt',
      order: 'DESC',
      status: statusFilter === 'all' ? undefined : statusFilter,
    })

    if (error) {
      toast.error(error.message || 'Không thể tải yêu cầu resell')
      setRequests([])
      setTotalItems(0)
    } else {
      const pagination = normalizeAdminPagination<ResellRequest>(
        data,
        PAGE_SIZE,
      )
      setRequests(pagination.items)
      setTotalItems(pagination.totalItems)
    }
    setLoading(false)
  }, [page, searchTerm, statusFilter])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, statusFilter])

  const totalPages = getAdminTotalPages(totalItems, PAGE_SIZE)

  const loadPickupEstimate = useCallback(async (requestId: string) => {
    setCalculatingPickup(true)
    const [estimate] = await resellRequestModel.getPickupEstimate(requestId)
    setCalculatingPickup(false)

    if (!estimate) return

    setShippingFee(String(estimate.shipping_fee || 0))
    setEstimatePickupAt(
      estimate.estimate_pickup_at
        ? new Date(estimate.estimate_pickup_at).toISOString().slice(0, 16)
        : '',
    )
  }, [])

  const openRequest = useCallback(
    (request: ResellRequest) => {
      const status =
        request.status === 'rejected' ? 'rejected' : ('approved' as const)
      const price = request.admin_price ? String(request.admin_price) : ''

      setSelectedRequest(request)
      setReviewStatus(status)
      setAdminPrice(price)
      setShippingFee(request.shipping_fee ? String(request.shipping_fee) : '')
      setEstimatePickupAt(
        request.estimate_pickup_at
          ? new Date(request.estimate_pickup_at).toISOString().slice(0, 16)
          : '',
      )
      setAdminNote(request.admin_note || '')
      setEmailSubject(
        request.email_subject || getDefaultSubject(request, status),
      )
      setEmailMessage(
        request.email_message ||
          getDefaultMessage(
            request,
            status,
            request.admin_price_label || formatVndText(price),
          ),
      )
      loadPickupEstimate(request.id)
    },
    [loadPickupEstimate],
  )

  const handleReviewStatusChange = (status: ResellRequestStatus) => {
    if (!selectedRequest) return
    setReviewStatus(status)
    setEmailSubject(getDefaultSubject(selectedRequest, status))
    setEmailMessage(
      getDefaultMessage(selectedRequest, status, formatVndText(adminPrice)),
    )
  }

  const handlePriceChange = (value: string) => {
    setAdminPrice(value)
    if (!selectedRequest) return
    setEmailMessage(
      getDefaultMessage(selectedRequest, reviewStatus, formatVndText(value)),
    )
  }

  const handleSubmitReview = async () => {
    if (!selectedRequest) return
    if (selectedRequest.status !== 'pending') {
      toast.error('Yêu cầu này đã được phản hồi, không thể gửi lại báo giá')
      return
    }
    if (!emailSubject.trim() || !emailMessage.trim()) {
      toast.error('Vui lòng nhập tiêu đề và nội dung email')
      return
    }

    setSubmitting(true)
    const [, error] = await resellRequestModel.review(selectedRequest.id, {
      admin_note: adminNote || undefined,
      admin_price: adminPrice ? Number(adminPrice) : undefined,
      admin_price_label: formatVndText(adminPrice) || undefined,
      email_message: emailMessage,
      email_subject: emailSubject,
      status: reviewStatus,
    })
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Không thể gửi phản hồi')
      return
    }

    toast.success('Đã cập nhật yêu cầu và gửi email cho khách hàng')
    setSelectedRequest(null)
    loadRequests()
  }

  const columns = useMemo(
    () => [
      {
        name: 'Yêu cầu',
        render: (request: ResellRequest) => (
          <div className="min-w-[150px] text-left">
            <p className="font-bold text-slate-900">{request.code}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              {formatDate(request.createdAt)}
            </p>
          </div>
        ),
      },
      {
        name: 'Khách hàng',
        render: (request: ResellRequest) => (
          <div className="min-w-[190px] text-left">
            <p className="font-bold text-slate-900">
              {request.customer_name || 'Không rõ'}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              {request.customer_email || request.customer_phone}
            </p>
          </div>
        ),
      },
      {
        className: 'max-w-[260px]',
        name: 'Sản phẩm',
        render: (request: ResellRequest) => (
          <div className="max-w-[260px] text-left">
            <p className="truncate text-sm font-bold text-slate-900">
              {request.product_name}
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-slate-500">
              {request.product_code} · {request.furniture_type || 'Nội thất'}
            </p>
          </div>
        ),
      },
      {
        name: 'Loại',
        render: (request: ResellRequest) => (
          <p className="font-bold text-slate-700">
            {getTypeLabel(request.type)}
          </p>
        ),
      },
      {
        name: 'Trạng thái',
        render: (request: ResellRequest) => (
          <Badge type={getStatusBadgeType(request.status)}>
            {getStatusLabel(request.status)}
          </Badge>
        ),
      },
      {
        name: '',
        render: (request: ResellRequest) => (
          <button
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-black text-white transition hover:bg-slate-800"
            type="button"
            onClick={() => openRequest(request)}
          >
            <Eye className="h-4 w-4" />
            Xem
          </button>
        ),
      },
    ],
    [openRequest],
  )

  const canSubmitReview = selectedRequest?.status === 'pending'
  const priceLabel =
    selectedRequest?.type === 'trade_in'
      ? 'Mức giá khách phải trả'
      : 'Mức giá mua lại'
  const submitButtonLabel = getSubmitButtonLabel(submitting, canSubmitReview)

  return (
    <div className="space-y-8">
      <AdminPageHeader
        description="Duyệt yêu cầu bán lại, thu cũ đổi mới và gửi email phản hồi cho khách hàng."
        title="Yêu cầu resell"
      />

      <AdminSearchToolbar
        filters={[
          {
            allLabel: 'Tất cả trạng thái',
            allValue: 'all',
            ariaLabel: 'Lọc trạng thái',
            id: 'status',
            onChange: (value) => setStatusFilter(value as StatusFilter),
            options: STATUS_OPTIONS,
            value: statusFilter,
          },
        ]}
        resultCount={totalItems}
        resultLabel="yêu cầu"
        searchPlaceholder="Tìm theo mã, khách hàng, sản phẩm..."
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
          data={requests}
          isFirstLoading={loading && !requests.length}
        />
      </AdminTableSection>

      <Dialog
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto rounded-md border-none p-0">
          {selectedRequest && (
            <>
              <DialogHeader className="border-b border-slate-100 px-8 py-6">
                <DialogTitle className="flex items-center gap-3 text-xl font-black uppercase tracking-tight text-slate-900">
                  <Mail className="h-5 w-5 text-brand-mint" />
                  Phản hồi yêu cầu {selectedRequest.code}
                </DialogTitle>
              </DialogHeader>

              <div className="grid gap-8 p-8 lg:grid-cols-[1fr_0.95fr]">
                <section className="space-y-6">
                  <div className="grid gap-4 rounded-md border border-slate-100 bg-slate-50 p-5 sm:grid-cols-2">
                    <Info
                      label="Khách hàng"
                      value={selectedRequest.customer_name}
                    />
                    <Info
                      label="Email"
                      value={selectedRequest.customer_email}
                    />
                    <Info
                      label="Số điện thoại"
                      value={selectedRequest.customer_phone}
                    />
                    <Info
                      label="Loại yêu cầu"
                      value={getTypeLabel(selectedRequest.type)}
                    />
                    <Info
                      label="Mã sản phẩm"
                      value={selectedRequest.product_code}
                    />
                    <Info
                      label="Tên sản phẩm"
                      value={selectedRequest.product_name}
                    />
                    <Info
                      label="Địa chỉ lấy hàng"
                      value={selectedRequest.pickup_address_text}
                    />
                    <Info
                      label="Phí vận chuyển"
                      value={formatPrice(
                        Number(selectedRequest.shipping_fee || 0),
                      )}
                    />
                    <Info
                      label="Ngày dự kiến đến lấy"
                      value={formatDate(selectedRequest.estimate_pickup_at)}
                    />
                  </div>

                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">
                      Ảnh 4 mặt sản phẩm
                    </h3>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      {PHOTO_FIELDS.map((photo) => (
                        <div
                          key={photo.key}
                          className="overflow-hidden rounded-md border border-slate-200 bg-white"
                        >
                          <div className="relative aspect-[4/3] bg-slate-100">
                            <Image
                              alt={photo.label}
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, 360px"
                              src={selectedRequest[photo.key]}
                              fill
                            />
                          </div>
                          <p className="px-4 py-3 text-sm font-bold text-slate-700">
                            {photo.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedRequest.item_details && (
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">
                        Ghi chú sản phẩm
                      </h3>
                      <p className="mt-3 whitespace-pre-wrap rounded-md border border-slate-100 bg-white p-4 text-sm leading-7 text-slate-700">
                        {selectedRequest.item_details}
                      </p>
                    </div>
                  )}
                </section>

                <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-black text-slate-950">
                    Form email gửi khách hàng
                  </h3>
                  <div className="mt-5 space-y-4">
                    <label
                      className="space-y-2 block"
                      htmlFor="resell-review-status"
                    >
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        Kết quả
                      </span>
                      <select
                        className={inputClass}
                        disabled={!canSubmitReview}
                        id="resell-review-status"
                        value={reviewStatus}
                        onChange={(event) =>
                          handleReviewStatusChange(
                            event.target.value as ResellRequestStatus,
                          )
                        }
                      >
                        <option value="approved">Chấp nhận và báo giá</option>
                        <option value="rejected">Từ chối</option>
                      </select>
                    </label>

                    <label
                      className="space-y-2 block"
                      htmlFor="resell-admin-price"
                    >
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        {priceLabel}
                      </span>
                      <input
                        className={inputClass}
                        disabled={!canSubmitReview}
                        id="resell-admin-price"
                        min="0"
                        placeholder="VD: 2500000"
                        type="number"
                        value={adminPrice}
                        onChange={(event) =>
                          handlePriceChange(event.target.value)
                        }
                      />
                    </label>

                    <div className="space-y-2 block">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        Phí vận chuyển / lấy hàng
                      </span>
                      <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-900">
                        {calculatingPickup
                          ? 'Đang tự tính...'
                          : formatPrice(Number(shippingFee || 0))}
                      </div>
                    </div>

                    <div className="space-y-2 block">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        Ngày dự kiến đến lấy
                      </span>
                      <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-900">
                        {getPickupEstimateLabel(
                          calculatingPickup,
                          estimatePickupAt,
                        )}
                      </div>
                    </div>

                    <label
                      className="space-y-2 block"
                      htmlFor="resell-email-subject"
                    >
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        Tiêu đề email
                      </span>
                      <input
                        className={inputClass}
                        disabled={!canSubmitReview}
                        id="resell-email-subject"
                        value={emailSubject}
                        onChange={(event) =>
                          setEmailSubject(event.target.value)
                        }
                      />
                    </label>

                    <label
                      className="space-y-2 block"
                      htmlFor="resell-email-message"
                    >
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        Nội dung email
                      </span>
                      <textarea
                        className="min-h-56 w-full resize-y rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold leading-7 text-slate-800 outline-none transition focus:border-brand-mint"
                        disabled={!canSubmitReview}
                        id="resell-email-message"
                        value={emailMessage}
                        onChange={(event) =>
                          setEmailMessage(event.target.value)
                        }
                      />
                    </label>

                    <label
                      className="space-y-2 block"
                      htmlFor="resell-admin-note"
                    >
                      <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                        Ghi chú nội bộ
                      </span>
                      <textarea
                        className="min-h-24 w-full resize-y rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold leading-7 text-slate-800 outline-none transition focus:border-brand-mint"
                        disabled={!canSubmitReview}
                        id="resell-admin-note"
                        placeholder="Ghi chú chỉ dùng trong admin"
                        value={adminNote}
                        onChange={(event) => setAdminNote(event.target.value)}
                      />
                    </label>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <button
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                      type="button"
                      onClick={() => setSelectedRequest(null)}
                    >
                      Đóng
                    </button>
                    <button
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-mint px-5 py-3 text-sm font-black text-white transition hover:bg-brand-mint/90 disabled:opacity-60"
                      disabled={submitting || !canSubmitReview}
                      type="button"
                      onClick={handleSubmitReview}
                    >
                      {reviewStatus === 'approved' ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      {submitButtonLabel}
                    </button>
                  </div>
                </section>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

const Info = ({ label, value }: { label: string; value?: string | null }) => (
  <div>
    <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p className="mt-1 text-sm font-bold text-slate-900">
      {value || 'Chưa có'}
    </p>
  </div>
)

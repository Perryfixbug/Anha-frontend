'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Edit, Loader2, Plus, TicketPercent, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import {
  AdminFieldError,
  AdminFormInput,
  AdminNumericInput,
} from '@/components/Admin/AdminFormControls'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { Table } from '@/components/Table'
import { voucherModel } from '@/services/models/voucherModel'
import { Voucher, VoucherDiscountType } from '@/types'
import {
  ADMIN_PAGE_SIZE,
  getAdminTotalPages,
  normalizeAdminPagination,
} from '@/utils/admin-pagination'
import { formatPrice } from '@/utils/format-price'
import {
  formatNumberInput,
  parseNumberInput,
} from '@/utils/admin-numeric-input'
import {
  getVoucherFormDefaults,
  voucherFormSchema,
  VoucherFormValues,
} from './voucher-form.schema'

const PAGE_SIZE = ADMIN_PAGE_SIZE
const ADMIN_INPUT_CLASS =
  'h-12 w-full rounded-md border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-mint'

const toDateInputValue = (value?: Date | string | null) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

const formatDate = (value?: Date | string | null) => {
  if (!value) return 'Không giới hạn'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Không giới hạn'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

const getDiscountText = (voucher: Voucher) => {
  if (voucher.discount_type === VoucherDiscountType.PERCENT) {
    return `${Number(voucher.discount_value || 0)}%`
  }
  return formatPrice(Number(voucher.discount_value || 0))
}

const VoucherFormDialog = ({
  isOpen,
  selectedVoucher,
  onOpenChange,
  onSuccess,
}: {
  isOpen: boolean
  selectedVoucher: Voucher | null
  onOpenChange: (value: boolean) => void
  onSuccess: () => void
}) => {
  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherFormSchema),
    defaultValues: getVoucherFormDefaults(),
  })

  const discountType = watch('discount_type')

  useEffect(() => {
    if (!isOpen) return

    if (selectedVoucher) {
      reset(
        getVoucherFormDefaults({
          code: selectedVoucher.code || '',
          name: selectedVoucher.name || '',
          discount_type: selectedVoucher.discount_type,
          discount_value: Number(selectedVoucher.discount_value || 0),
          min_order_amount: Number(selectedVoucher.min_order_amount || 0),
          max_discount_amount: selectedVoucher.max_discount_amount
            ? Number(selectedVoucher.max_discount_amount)
            : undefined,
          usage_limit: Number(selectedVoucher.usage_limit || 0),
          active: Boolean(selectedVoucher.active),
          starts_at: toDateInputValue(selectedVoucher.starts_at),
          ends_at: toDateInputValue(selectedVoucher.ends_at),
        }),
      )
    } else {
      reset(getVoucherFormDefaults())
    }
  }, [isOpen, reset, selectedVoucher])

  const onSubmit = async (values: VoucherFormValues) => {
    try {
      const payload = {
        code: values.code.trim().toUpperCase(),
        name: values.name?.trim() || null,
        discount_type: values.discount_type,
        discount_value: values.discount_value,
        min_order_amount: values.min_order_amount,
        max_discount_amount:
          values.max_discount_amount !== undefined &&
          values.max_discount_amount !== null &&
          values.max_discount_amount > 0
            ? values.max_discount_amount
            : null,
        usage_limit: values.usage_limit,
        active: values.active,
        starts_at: values.starts_at || null,
        ends_at: values.ends_at || null,
      }

      const [, error] = selectedVoucher
        ? await voucherModel.update(payload as any, selectedVoucher.id)
        : await voucherModel.create(payload as any)

      if (error) throw new Error(error.message || 'Không thể lưu voucher')

      toast.success(selectedVoucher ? 'Đã cập nhật voucher' : 'Đã tạo voucher')
      onOpenChange(false)
      onSuccess()
    } catch (error: any) {
      toast.error(error.message || 'Không thể lưu voucher')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl overflow-hidden p-0">
        <form className="bg-white" onSubmit={handleSubmit(onSubmit)}>
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <DialogTitle className="text-xl font-black text-slate-950">
              {selectedVoucher ? 'Sửa voucher' : 'Thêm voucher'}
            </DialogTitle>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              Cài mức giảm, đơn tối thiểu, giới hạn lượt dùng và thời gian hiệu
              lực.
            </p>
          </div>

          <div className="grid max-h-[70vh] gap-4 overflow-y-auto p-6 md:grid-cols-2">
            <VoucherField label="Mã voucher">
              <input className={ADMIN_INPUT_CLASS} {...register('code')} />
              <AdminFieldError message={errors.code?.message} />
            </VoucherField>

            <VoucherField label="Tên hiển thị">
              <input className={ADMIN_INPUT_CLASS} {...register('name')} />
            </VoucherField>

            <VoucherField label="Kiểu giảm">
              <select
                className={ADMIN_INPUT_CLASS}
                {...register('discount_type')}
              >
                <option value={VoucherDiscountType.PERCENT}>Theo %</option>
                <option value={VoucherDiscountType.AMOUNT}>Theo số tiền</option>
              </select>
            </VoucherField>

            <VoucherField label="Giá trị giảm">
              <Controller
                control={control}
                name="discount_value"
                render={({ field }) => (
                  <AdminNumericInput
                    className={ADMIN_INPUT_CLASS}
                    mode={
                      discountType === VoucherDiscountType.PERCENT
                        ? 'percent'
                        : 'price'
                    }
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <AdminFieldError message={errors.discount_value?.message} />
            </VoucherField>

            <VoucherField label="Đơn tối thiểu">
              <Controller
                control={control}
                name="min_order_amount"
                render={({ field }) => (
                  <AdminNumericInput
                    className={ADMIN_INPUT_CLASS}
                    mode="price"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <AdminFieldError message={errors.min_order_amount?.message} />
            </VoucherField>

            <VoucherField label="Giảm tối đa">
              <Controller
                control={control}
                name="max_discount_amount"
                render={({ field }) => (
                  <AdminFormInput
                    className={ADMIN_INPUT_CLASS}
                    inputMode="numeric"
                    placeholder="Bỏ trống nếu không giới hạn"
                    value={
                      field.value != null && field.value > 0
                        ? formatNumberInput(field.value)
                        : ''
                    }
                    onChange={(event) => {
                      const parsed = parseNumberInput(event.target.value)
                      field.onChange(parsed > 0 ? parsed : undefined)
                    }}
                  />
                )}
              />
              <AdminFieldError message={errors.max_discount_amount?.message} />
            </VoucherField>

            <VoucherField label="Lượt dùng">
              <Controller
                control={control}
                name="usage_limit"
                render={({ field }) => (
                  <AdminNumericInput
                    className={ADMIN_INPUT_CLASS}
                    mode="integer"
                    placeholder="0 là không giới hạn"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <AdminFieldError message={errors.usage_limit?.message} />
            </VoucherField>

            <VoucherField label="Trạng thái">
              <label
                className="flex h-12 items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700"
                htmlFor="voucher-active"
              >
                <input
                  id="voucher-active"
                  type="checkbox"
                  {...register('active')}
                />
                Đang bật
              </label>
            </VoucherField>

            <VoucherField label="Ngày bắt đầu">
              <AdminFormInput
                className={ADMIN_INPUT_CLASS}
                type="date"
                {...register('starts_at')}
              />
            </VoucherField>

            <VoucherField label="Ngày kết thúc">
              <AdminFormInput
                className={ADMIN_INPUT_CLASS}
                type="date"
                {...register('ends_at')}
              />
            </VoucherField>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button
              className="rounded-md border border-slate-200 px-5 py-3 text-sm font-black text-slate-600"
              disabled={isSubmitting}
              type="button"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </button>
            <button
              className="flex items-center gap-2 rounded-md bg-slate-900 px-5 py-3 text-sm font-black text-white disabled:opacity-50"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {selectedVoucher ? 'Cập nhật' : 'Tạo voucher'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function VoucherField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {children}
    </div>
  )
}

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [voucherToDelete, setVoucherToDelete] = useState<Voucher | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [searchTerm])

  const loadVouchers = useCallback(async () => {
    setLoading(true)
    const [payload, error] = await voucherModel.getAll({
      limit: PAGE_SIZE,
      page,
      search: searchTerm || undefined,
    })

    if (error) {
      toast.error(error.message || 'Không thể tải voucher')
      setVouchers([])
      setTotalItems(0)
    } else if (payload) {
      const pagination = normalizeAdminPagination<Voucher>(payload, PAGE_SIZE)
      setVouchers(pagination.items)
      setTotalItems(pagination.totalItems)
    }
    setLoading(false)
  }, [page, searchTerm])

  useEffect(() => {
    loadVouchers()
  }, [loadVouchers])

  const confirmDelete = async () => {
    if (!voucherToDelete) return

    setIsDeleting(true)
    const [, error] = await voucherModel.delete(voucherToDelete.id)
    if (error) {
      toast.error(error.message || 'Không thể xóa voucher')
    } else {
      toast.success('Đã xóa voucher')
      setVoucherToDelete(null)
      loadVouchers()
    }
    setIsDeleting(false)
  }

  const columns = useMemo(
    () => [
      {
        name: 'Voucher',
        render: (voucher: Voucher) => (
          <div className="min-w-[180px] text-left">
            <p className="font-black uppercase text-slate-900">
              {voucher.code}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {voucher.name || 'Không có tên'}
            </p>
          </div>
        ),
      },
      {
        name: 'Giảm',
        render: (voucher: Voucher) => (
          <div className="min-w-[120px] text-left">
            <p className="font-black text-brand-mint">
              {getDiscountText(voucher)}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              Tối thiểu {formatPrice(Number(voucher.min_order_amount || 0))}
            </p>
          </div>
        ),
      },
      {
        name: 'Lượt dùng',
        render: (voucher: Voucher) => (
          <span className="text-sm font-bold text-slate-700">
            {Number(voucher.used_count || 0)} /{' '}
            {Number(voucher.usage_limit || 0) || '∞'}
          </span>
        ),
      },
      {
        name: 'Hiệu lực',
        render: (voucher: Voucher) => (
          <div className="min-w-[160px] text-sm font-semibold text-slate-600">
            <p>{formatDate(voucher.starts_at)}</p>
            <p className="mt-1 text-slate-400">{formatDate(voucher.ends_at)}</p>
          </div>
        ),
      },
      {
        name: 'Trạng thái',
        render: (voucher: Voucher) => (
          <Badge type={voucher.active ? 'success' : 'warning'}>
            {voucher.active ? 'Đang bật' : 'Đã tắt'}
          </Badge>
        ),
      },
      {
        className: 'text-right',
        name: '',
        render: (voucher: Voucher) => (
          <div className="flex items-center justify-end gap-2">
            <button
              aria-label="Sửa voucher"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-mint"
              type="button"
              onClick={() => {
                setSelectedVoucher(voucher)
                setIsFormOpen(true)
              }}
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              aria-label="Xóa voucher"
              className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
              type="button"
              onClick={() => setVoucherToDelete(voucher)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [],
  )

  return (
    <div className="space-y-8">
      <AdminPageHeader
        actionIcon={<Plus className="h-5 w-5" />}
        actionLabel="Thêm voucher"
        description="Tạo mã giảm giá cho giỏ hàng, giới hạn lượt dùng và thời gian áp dụng."
        title="Quản lý voucher"
        onAction={() => {
          setSelectedVoucher(null)
          setIsFormOpen(true)
        }}
      />

      <AdminSearchToolbar
        resultCount={totalItems}
        resultLabel="voucher"
        searchPlaceholder="Tìm theo mã hoặc tên voucher..."
        searchValue={searchInput}
        onSearchChange={setSearchInput}
      />

      <AdminTableSection
        currentPage={page}
        totalPages={getAdminTotalPages(totalItems, PAGE_SIZE)}
        onPageChange={setPage}
      >
        {loading || vouchers.length > 0 ? (
          <Table columns={columns} data={vouchers} isFirstLoading={loading} />
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <TicketPercent className="mb-4 h-12 w-12 text-slate-200" />
            <h3 className="text-lg font-black text-slate-900">
              Chưa có voucher
            </h3>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Tạo mã đầu tiên để khách có thể áp dụng ở giỏ hàng.
            </p>
          </div>
        )}
      </AdminTableSection>

      <VoucherFormDialog
        isOpen={isFormOpen}
        selectedVoucher={selectedVoucher}
        onOpenChange={setIsFormOpen}
        onSuccess={loadVouchers}
      />

      <Dialog
        open={Boolean(voucherToDelete)}
        onOpenChange={(open) => {
          if (!open) setVoucherToDelete(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogTitle>Xóa voucher</DialogTitle>
          <p className="mt-2 text-sm text-slate-600">
            Voucher này sẽ không còn dùng được ở giỏ hàng sau khi xóa.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600"
              disabled={isDeleting}
              type="button"
              onClick={() => setVoucherToDelete(null)}
            >
              Hủy
            </button>
            <button
              className="flex items-center gap-2 rounded-md bg-rose-500 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
              disabled={isDeleting}
              type="button"
              onClick={confirmDelete}
            >
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Xóa
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

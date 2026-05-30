/* eslint-disable no-nested-ternary */

'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Plus,
  Edit,
  Trash2,
  Home,
  Loader2,
  AlertCircle,
  Info,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { roomSetModel } from '@/services/models/roomsetModel'
import { productModel } from '@/services/models/productModel'
import { Product, RoomSet } from '@/types'
import { RoomType } from '@/types/model/roomset'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import { RoomImageGallerySection } from '@/components/Admin/RoomImageGallerySection'
import {
  RoomProductSelector,
  RoomProductFormItem,
} from '@/components/Admin/RoomProductSelector'
import {
  AdminFormField,
  AdminFormInput,
  AdminFormSelect,
  AdminFormTextarea,
  AdminFieldError,
  AdminNumericInput,
} from '@/components/Admin/AdminFormControls'
import {
  ADMIN_PAGE_SIZE,
  extractAdminItems,
  normalizeAdminPagination,
  NormalizedAdminPagination,
} from '@/utils/admin-pagination'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'
import {
  getRoomFormDefaults,
  roomFormSchema,
  RoomFormValues,
} from './room-form.schema'

const PAGE_SIZE = ADMIN_PAGE_SIZE
const MAX_IMAGES = 10

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  [RoomType.LIVING_ROOM]: 'Living Room',
  [RoomType.BED_ROOM]: 'Bed Room',
  [RoomType.DINING_ROOM]: 'Dining Room',
  [RoomType.HOME_OFFICE]: 'Home Office',
}

const ROOM_TYPE_CATEGORY_KEYWORDS: Record<RoomType, string[]> = {
  [RoomType.LIVING_ROOM]: ['living room', 'living_room'],
  [RoomType.BED_ROOM]: ['bed room', 'bedroom', 'bed_room'],
  [RoomType.DINING_ROOM]: ['dining room', 'dining_room'],
  [RoomType.HOME_OFFICE]: ['home office', 'home_office'],
}

const normalizeText = (value: unknown) =>
  String(value || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .trim()

const getDiscountedRoomPrice = (room?: Partial<RoomSet> | null) => {
  const originPrice = Number(room?.origin_price || 0)
  const discount = Number(room?.room_discount || 0)
  return discount > 0 ? originPrice * (1 - discount / 100) : originPrice
}

const formatAdminPrice = (value: number, currency?: string) =>
  `${Number(value || 0).toLocaleString('vi-VN')} ${currency || 'VND'}`

const isProductMatchedRoomType = (
  product: Product,
  roomType: RoomType,
): boolean => {
  const categoryRoomType = normalizeText((product as any)?.category?.room_type)
  const normalizedRoomType = normalizeText(roomType)

  if (categoryRoomType) {
    return categoryRoomType === normalizedRoomType
  }

  const categoryName = normalizeText((product as any)?.category?.name)
  const keywords = ROOM_TYPE_CATEGORY_KEYWORDS[roomType] || []
  return keywords.some((keyword) => categoryName.includes(keyword))
}

const extractRoomProducts = (room?: RoomSet | null): RoomProductFormItem[] => {
  const rawProducts = room?.products
  if (!Array.isArray(rawProducts)) return []

  return rawProducts
    .map((item: any) => {
      const publicId = String(
        item?.product?.public_id || item?.public_id || '',
      ).trim()
      if (!publicId) return null

      const quantity = Number(item?.quantity)
      return {
        public_id: publicId,
        quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
      }
    })
    .filter(Boolean) as RoomProductFormItem[]
}

/** Số sản phẩm tải sẵn khi đã chọn loại phòng (lọc room_type ở client). */
const PRODUCT_CATALOG_PAGE_SIZE = 100

const extractProductsFromListResponse = (data: unknown): Product[] => {
  return extractAdminItems<Product>(data)
}

interface RoomTableProps {
  rooms: RoomSet[]
  loading: boolean
  onEdit: (room: RoomSet) => void
  onDelete: (room: RoomSet) => void
}

const RoomTable = ({ rooms, loading, onEdit, onDelete }: RoomTableProps) => {
  const columns = useMemo(
    () => [
      {
        name: 'Bộ phòng',
        render: (room: RoomSet) => {
          const imageUrl = (room.images || [])[0]?.image_url

          return (
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden">
                {imageUrl ? (
                  <img
                    alt={room.name}
                    className="h-full w-full object-cover"
                    src={optimizeCloudinaryUrl(imageUrl)}
                  />
                ) : (
                  <Home className="h-6 w-6 text-slate-400" />
                )}
              </div>
              <div>
                <p className="font-bold text-slate-900">{room.name}</p>
                <p className="text-xs text-slate-500 font-medium uppercase">
                  Code: {room.code}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        name: 'Loại phòng',
        render: (room: RoomSet) => (
          <div className="flex items-center gap-1.5 font-semibold text-slate-600">
            {ROOM_TYPE_LABELS[room.room_type] || 'Không xác định'}
          </div>
        ),
      },
      {
        name: 'Giá bán',
        render: (room: RoomSet) => {
          const hasDiscount = Number(room.room_discount || 0) > 0

          return (
            <div className="space-y-0.5">
              <p className="font-bold text-brand-mint">
                {formatAdminPrice(getDiscountedRoomPrice(room), room.currency)}
              </p>
              {hasDiscount && (
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-slate-400 line-through">
                    {formatAdminPrice(
                      Number(room.origin_price || 0),
                      room.currency,
                    )}
                  </p>
                  <Badge className="text-[10px]" type="error">
                    -{room.room_discount}%
                  </Badge>
                </div>
              )}
            </div>
          )
        },
      },
      {
        name: 'Tình trạng',
        render: (room: RoomSet) => (
          <div className="space-y-1">
            <Badge type={room.available ? 'success' : 'error'}>
              {room.available ? 'Có sẵn' : 'Không khả dụng'}
            </Badge>
            <p className="text-[10px] text-slate-500 font-medium">
              ⭐ {Number(room?.rate ?? 0).toFixed(1)}
            </p>
          </div>
        ),
      },
      {
        name: '',
        className: 'text-right',
        render: (room: RoomSet) => (
          <div className="flex items-center justify-end gap-2">
            <button
              aria-label="Sửa bộ phòng"
              className="p-2 text-slate-400 hover:text-brand-mint transition-colors"
              onClick={() => onEdit(room)}
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              aria-label="Xóa bộ phòng"
              className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
              onClick={() => onDelete(room)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete],
  )

  return <Table columns={columns} data={rooms} isFirstLoading={loading} />
}

const RoomFormDialog = ({
  isOpen,
  onOpenChange,
  selectedRoom,
  onSuccess,
}: {
  isOpen: boolean
  onOpenChange: (value: boolean) => void
  selectedRoom: RoomSet | null
  onSuccess: () => void
}) => {
  const [productItems, setProductItems] = useState<RoomProductFormItem[]>([])
  const [previews, setPreviews] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [searchedProducts, setSearchedProducts] = useState<Product[]>([])
  const [productSearchLoading, setProductSearchLoading] = useState(false)

  const isEditMode = Boolean(selectedRoom)

  const formValues = useMemo(
    () => getRoomFormDefaults(selectedRoom),
    [selectedRoom],
  )

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomFormSchema),
    defaultValues: formValues,
    values: formValues,
  })

  const roomTypeValue = watch('room_type') as RoomType | ''
  const watchedPrice = watch('origin_price')
  const watchedDiscount = watch('room_discount')
  const watchedCurrency = watch('currency')

  const liveDiscountedPrice = useMemo(() => {
    const originPrice = Number(watchedPrice || 0)
    const discount = Number(watchedDiscount || 0)
    return discount > 0 ? originPrice * (1 - discount / 100) : originPrice
  }, [watchedDiscount, watchedPrice])

  const loadProductsCatalog = useCallback(async () => {
    setProductSearchLoading(true)
    try {
      const [data, err] = await productModel.getAll({
        page: 1,
        limit: PRODUCT_CATALOG_PAGE_SIZE,
      })

      if (err) {
        console.error('Lỗi tải danh sách sản phẩm:', err)
        setSearchedProducts([])
      } else {
        setSearchedProducts(extractProductsFromListResponse(data))
      }
    } catch (error) {
      console.error('Lỗi khi tải danh sách sản phẩm:', error)
      setSearchedProducts([])
    } finally {
      setProductSearchLoading(false)
    }
  }, [])

  const roomProductsFromSelection = useMemo(() => {
    if (!isEditMode || !selectedRoom?.products) return [] as Product[]
    return selectedRoom.products
      .map((p) => p.product)
      .filter(Boolean) as Product[]
  }, [isEditMode, selectedRoom?.products])

  // Gộp sản phẩm đang gắn room (sửa) với catalog / kết quả tìm kiếm
  const allAvailableProducts: Product[] = useMemo(() => {
    const merged = new Map<string, Product>()
    for (const p of roomProductsFromSelection) {
      if (p?.public_id) merged.set(p.public_id, p)
    }
    for (const p of searchedProducts) {
      if (p?.public_id) merged.set(p.public_id, p)
    }
    return Array.from(merged.values())
  }, [searchedProducts, roomProductsFromSelection])

  const productStockMap = useMemo(
    () =>
      new Map(
        allAvailableProducts.map((product) => [
          product.public_id,
          Number(product.quantity) || 0,
        ]),
      ),
    [allAvailableProducts],
  )

  const productsMatchedRoomType = useMemo(() => {
    if (!roomTypeValue) return []
    return allAvailableProducts.filter((product) =>
      isProductMatchedRoomType(product, roomTypeValue as RoomType),
    )
  }, [allAvailableProducts, roomTypeValue])

  useEffect(() => {
    if (!isOpen) {
      setSearchedProducts([])
      return
    }

    setProductItems(extractRoomProducts(selectedRoom))
    setPreviews(
      (selectedRoom?.images || []).map((img: any) => ({
        url: img.image_url,
        id: img.id,
        public_id: img.public_id,
      })),
    )
  }, [isOpen, selectedRoom])

  useEffect(() => {
    if (!isOpen || !roomTypeValue) return
    loadProductsCatalog().catch(() => undefined)
  }, [isOpen, roomTypeValue, loadProductsCatalog])

  useEffect(() => {
    return () => {
      previews.forEach((p) => {
        if (p.url?.startsWith('blob:')) {
          URL.revokeObjectURL(p.url)
        }
      })
    }
  }, [previews])

  useEffect(() => {
    if (!roomTypeValue) {
      if (!isEditMode) {
        setProductItems([])
      }
      return
    }

    if (!isEditMode) {
      setProductItems((prev) =>
        prev.filter((item) =>
          productsMatchedRoomType.some(
            (product) => product.public_id === item.public_id,
          ),
        ),
      )
    }
  }, [roomTypeValue, productsMatchedRoomType, isEditMode])

  const handleRemoveProductRow = (index: number) => {
    setProductItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const availableSlots = MAX_IMAGES - previews.length
    if (availableSlots <= 0) {
      toast.error(`Chỉ được tải lên tối đa ${MAX_IMAGES} ảnh!`)
      return
    }

    const filesToAdd = files.slice(0, availableSlots)
    if (files.length > availableSlots) {
      toast.error(
        `Chỉ lấy ${availableSlots} ảnh đầu tiên do giới hạn ${MAX_IMAGES} ảnh.`,
      )
    }

    setPreviews((prev) => [
      ...prev,
      ...filesToAdd.map((f) => ({ url: URL.createObjectURL(f), file: f })),
    ])

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeImage = (index: number) => {
    const target = previews[index]
    if (target?.url?.startsWith('blob:')) {
      URL.revokeObjectURL(target.url)
    }

    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleProductChange = (
    index: number,
    key: keyof RoomProductFormItem,
    value: string | number,
  ) => {
    setProductItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item
        if (key === 'quantity') {
          const quantity = Number(value)
          return {
            ...item,
            quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
          }
        }
        return { ...item, [key]: String(value) }
      }),
    )
  }

  const onSubmit = async (values: RoomFormValues) => {
    try {
      const normalizedProducts = productItems
        .filter((item) => item.public_id)
        .map((item) => ({
          public_id: item.public_id,
          quantity: Number(item.quantity) || 1,
        }))

      const duplicateIds = new Set<string>()
      const seenIds = new Set<string>()
      normalizedProducts.forEach((item) => {
        if (seenIds.has(item.public_id)) {
          duplicateIds.add(item.public_id)
        }
        seenIds.add(item.public_id)
      })

      if (duplicateIds.size > 0) {
        toast.error('Có sản phẩm bị trùng. Vui lòng kiểm tra lại!')
        return
      }

      const roomData = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        room_type: values.room_type,
        origin_price: values.origin_price,
        currency: values.currency || 'VND',
        room_discount: values.room_discount,
        rate: values.rate,
        store: values.store,
        products: normalizedProducts,
      }

      if (selectedRoom) {
        const updatePayload: any = {
          ...roomData,
          products: JSON.stringify(roomData.products || []),
        }

        const [, err] = await roomSetModel.update(
          updatePayload,
          String(selectedRoom.public_id),
        )
        if (err) throw new Error(err.message || 'Cập nhật thất bại')
        toast.success('Cập nhật thành công!')
      } else {
        const payload = new FormData()
        payload.append('name', roomData.name)
        payload.append('description', roomData.description || '')
        payload.append('room_type', roomData.room_type)
        payload.append('origin_price', String(roomData.origin_price))
        payload.append('currency', roomData.currency)
        payload.append('room_discount', String(roomData.room_discount))
        payload.append('rate', String(roomData.rate))
        payload.append('store', String(roomData.store))
        payload.append('products', JSON.stringify(roomData.products || []))

        previews
          .map((item) => item.file)
          .filter(Boolean)
          .forEach((file) => payload.append('images', file))

        const [, err] = await roomSetModel.createWithFiles(payload)
        if (err) throw new Error(err.message || 'Thêm mới thất bại')
        toast.success('Thêm mới thành công!')
      }

      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-[70vw] p-0 overflow-hidden rounded-3xl border-none shadow-2xl"
      >
        <DialogTitle className="sr-only">
          {selectedRoom ? 'Cập nhật' : 'Thêm mới'} bộ phòng
        </DialogTitle>
        <div className="grid grid-cols-1 md:grid-cols-5 h-[85vh]">
          <RoomImageGallerySection
            editHintText="Chế độ cập nhật chỉ hiển thị ảnh hiện tại, chưa hỗ trợ upload ảnh mới (giống flow Product hiện tại)."
            fileInputRef={fileInputRef}
            isEditMode={isEditMode}
            maxImages={MAX_IMAGES}
            previewAlt="Room preview"
            previews={previews}
            onFileChange={handleFileChange}
            onRemoveImage={removeImage}
          />

          <div className="md:col-span-3 bg-white p-10 overflow-y-auto">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase">
                  {selectedRoom ? 'Cập nhật' : 'Thêm mới'} bộ phòng
                </h2>
              </div>

              <div className="space-y-4">
                <AdminFormField label="Tên bộ phòng" required>
                  <Controller
                    control={control}
                    name="name"
                    render={({ field }) => (
                      <AdminFormInput
                        id="form-name"
                        placeholder="VD: Modern Living Room Set"
                        {...field}
                        value={field.value ?? ''}
                      />
                    )}
                  />
                  <AdminFieldError message={errors.name?.message} />
                </AdminFormField>

                <AdminFormField label="Loại phòng" required>
                  <Controller
                    control={control}
                    name="room_type"
                    render={({ field }) => (
                      <AdminFormSelect
                        disabled={isEditMode}
                        id="form-room_type"
                        {...field}
                        value={field.value ?? ''}
                      >
                        <option value="">Chọn loại phòng</option>
                        {Object.entries(ROOM_TYPE_LABELS).map(
                          ([type, label]) => (
                            <option key={type} value={type}>
                              {label}
                            </option>
                          ),
                        )}
                      </AdminFormSelect>
                    )}
                  />
                  {isEditMode ? (
                    <p className="text-[10px] text-slate-500 ml-1">
                      Không thể đổi loại phòng khi cập nhật.
                    </p>
                  ) : null}
                  <AdminFieldError message={errors.room_type?.message} />
                </AdminFormField>

                <AdminFormField label="Sản phẩm trong bộ phòng">
                  <RoomProductSelector
                    isSearchingProducts={productSearchLoading}
                    productItems={productItems}
                    productStockMap={productStockMap}
                    productsMatchedRoomType={productsMatchedRoomType}
                    roomTypeValue={roomTypeValue}
                    onAddProduct={(publicId) =>
                      setProductItems((prev) => [
                        ...prev,
                        { public_id: publicId, quantity: 1 },
                      ])
                    }
                    onProductChange={handleProductChange}
                    onRemoveProduct={handleRemoveProductRow}
                  />
                </AdminFormField>

                <AdminFormField label="Đánh giá (⭐)">
                  <Controller
                    control={control}
                    name="rate"
                    render={({ field }) => (
                      <AdminNumericInput
                        className="text-amber-500"
                        id="form-rate"
                        mode="decimal"
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <AdminFieldError message={errors.rate?.message} />
                </AdminFormField>

                <div className="grid grid-cols-2 gap-4">
                  <AdminFormField label="Giá tiêu chuẩn" required>
                    <Controller
                      control={control}
                      name="origin_price"
                      render={({ field }) => (
                        <AdminNumericInput
                          id="form-origin_price"
                          mode="price"
                          placeholder="100.000.000"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                    <AdminFieldError message={errors.origin_price?.message} />
                  </AdminFormField>

                  <AdminFormField label="Loại tiền">
                    <Controller
                      control={control}
                      name="currency"
                      render={({ field }) => (
                        <AdminFormInput
                          id="form-currency"
                          {...field}
                          value={field.value ?? ''}
                        />
                      )}
                    />
                    <AdminFieldError message={errors.currency?.message} />
                  </AdminFormField>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <AdminFormField label="Giảm giá (%)">
                    <Controller
                      control={control}
                      name="room_discount"
                      render={({ field }) => (
                        <AdminNumericInput
                          className="text-rose-500"
                          id="form-room_discount"
                          mode="percent"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                    <AdminFieldError message={errors.room_discount?.message} />
                  </AdminFormField>

                  <AdminFormField label="Cửa hàng">
                    <Controller
                      control={control}
                      name="store"
                      render={({ field }) => (
                        <AdminNumericInput
                          id="form-store"
                          mode="integer"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                    <AdminFieldError message={errors.store?.message} />
                  </AdminFormField>
                </div>

                <AdminFormField label="Giá sau giảm">
                  <div className="rounded-md border border-brand-mint/20 bg-brand-mint/5 px-5 py-3.5">
                    <p className="text-sm font-black text-brand-mint">
                      {formatAdminPrice(liveDiscountedPrice, watchedCurrency)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Tính từ giá tiêu chuẩn và % giảm giá hiện tại của bộ
                      phòng.
                    </p>
                  </div>
                </AdminFormField>

                <AdminFormField label="Mô tả">
                  <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                      <AdminFormTextarea
                        className="font-bold"
                        id="form-description"
                        placeholder="Mô tả chi tiết về bộ phòng..."
                        rows={3}
                        {...field}
                        value={field.value ?? ''}
                      />
                    )}
                  />
                </AdminFormField>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  className="px-6 py-3 border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-all"
                  type="button"
                  onClick={() => onOpenChange(false)}
                >
                  Hủy bỏ
                </button>
                <button
                  className="px-6 py-3 bg-brand-mint text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-mint/90 transition-all flex items-center gap-2"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {selectedRoom ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const DeleteConfirmDialog = ({
  isOpen,
  onOpenChange,
  selectedRoom,
  onConfirm,
  isDeleting,
}: any) => (
  <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent
      aria-describedby={undefined}
      className="max-w-md border-none shadow-lg"
    >
      <DialogTitle className="sr-only">Xác nhận xóa bộ phòng</DialogTitle>
      <div className="p-8">
        <div className="flex gap-4 mb-6">
          <div className="h-12 w-12 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="h-6 w-6 text-rose-600" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Xóa bộ phòng</h2>
            <p className="text-sm text-slate-500 mt-1">
              Bạn có chắc muốn xóa "<strong>{selectedRoom?.name}</strong>"?
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 bg-slate-50 p-4 border border-slate-200 mb-6">
          Thao tác này không thể hoàn tác. Tất cả dữ liệu liên quan sẽ bị xóa.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            className="px-6 py-3 border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
          >
            Hủy bỏ
          </button>
          <button
            className="px-6 py-3 bg-rose-600 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-rose-700 transition-all flex items-center gap-2"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Xóa
          </button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
)

// --- MAIN PAGE ---
export default function AdminRoomPage() {
  const [paginatedRooms, setPaginatedRooms] =
    useState<NormalizedAdminPagination<RoomSet> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<RoomSet | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadRooms = useCallback(async () => {
    setLoading(true)
    setError('')

    const queryParams: any = {
      page,
      limit: PAGE_SIZE,
    }
    if (searchTerm) queryParams.search = searchTerm
    if (roomTypeFilter) queryParams.room_type = roomTypeFilter

    const [pData, pErr] = await roomSetModel.getAll(queryParams)

    if (pErr) {
      setError(pErr.message || 'Không tải được bộ phòng')
      setPaginatedRooms(null)
    } else if (pData) {
      setPaginatedRooms(normalizeAdminPagination<RoomSet>(pData, PAGE_SIZE))
    }

    setLoading(false)
  }, [page, searchTerm, roomTypeFilter])

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, roomTypeFilter])

  /* ---------- Actions ---------- */
  const handleAddRoom = () => {
    setSelectedRoom(null)
    setIsFormOpen(true)
  }

  const handleEditRoom = (room: RoomSet) => {
    setSelectedRoom(room)
    setIsFormOpen(true)
  }

  const handleDeleteRoom = (room: RoomSet) => {
    setSelectedRoom(room)
    setIsDeleteOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedRoom) return
    setIsDeleting(true)

    try {
      const [, err] = await roomSetModel.delete(String(selectedRoom.public_id))
      if (err) throw new Error(err.message || 'Xóa thất bại')

      toast.success('Xóa thành công!')
      setIsDeleteOpen(false)

      // Giữ UX nhất quán: nếu xóa item cuối của trang thì lùi trang
      if (paginatedRooms?.items?.length === 1 && page > 1) {
        setPage((prev) => prev - 1)
      } else {
        loadRooms()
      }
    } catch (err: any) {
      toast.error(err.message || 'Xóa thất bại')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6 pb-20">
      <AdminPageHeader
        actionIcon={<Plus className="h-5 w-5 stroke-[3px]" />}
        actionLabel="THÊM MỚI"
        description="Quản lý bộ sưu tập nội thất theo loại phòng."
        title="KHO BỘ PHÒNG"
        onAction={handleAddRoom}
      />
      <AdminSearchToolbar
        filters={[
          {
            id: 'filterRoomType',
            ariaLabel: 'Lọc theo loại phòng',
            value: roomTypeFilter,
            onChange: setRoomTypeFilter,
            allLabel: 'Tất cả loại phòng',
            options: Object.entries(ROOM_TYPE_LABELS).map(([type, label]) => ({
              label,
              value: type,
            })),
          },
        ]}
        resultCount={paginatedRooms?.totalItems || 0}
        resultLabel="bộ phòng"
        searchAriaLabel="Tìm kiếm bộ phòng"
        searchPlaceholder="Tìm kiếm bộ phòng..."
        searchValue={searchInput}
        onSearchChange={(val) => {
          setSearchInput(val)
          setSearchTerm(val)
        }}
      />
      <AdminTableSection
        currentPage={page}
        totalPages={paginatedRooms?.totalPages || 1}
        onPageChange={setPage}
      >
        {error ? (
          <div className="p-20 text-center">
            <Info className="h-10 w-10 text-rose-500 mx-auto mb-4" />
            <h3 className="font-black text-slate-900 mb-4">{error}</h3>
            <button
              className="px-6 py-3 bg-slate-900 text-white rounded-md font-black"
              onClick={loadRooms}
            >
              THỬ LẠI
            </button>
          </div>
        ) : !loading && !paginatedRooms?.items?.length ? (
          <div className="p-20 text-center flex flex-col items-center justify-center h-full">
            <Home className="h-12 w-12 text-slate-200 mb-4" />
            <h3 className="text-xl font-black text-slate-900 mb-2 uppercase">
              Không có bộ phòng nào
            </h3>
            <p className="text-slate-500 font-medium max-w-xs mx-auto">
              Không tìm thấy bộ phòng nào khớp với tiêu chí tìm kiếm của bạn.
              {searchTerm || roomTypeFilter
                ? ' Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'
                : ' Hãy bắt đầu bằng cách thêm bộ phòng mới.'}
            </p>
          </div>
        ) : (
          <RoomTable
            loading={loading}
            rooms={paginatedRooms?.items || []}
            onDelete={handleDeleteRoom}
            onEdit={handleEditRoom}
          />
        )}
      </AdminTableSection>

      {isFormOpen ? (
        <RoomFormDialog
          key={selectedRoom?.public_id ?? 'new'}
          isOpen={isFormOpen}
          selectedRoom={selectedRoom}
          onOpenChange={setIsFormOpen}
          onSuccess={loadRooms}
        />
      ) : null}

      <DeleteConfirmDialog
        isDeleting={isDeleting}
        isOpen={isDeleteOpen}
        selectedRoom={selectedRoom}
        onConfirm={handleConfirmDelete}
        onOpenChange={setIsDeleteOpen}
      />
    </div>
  )
}

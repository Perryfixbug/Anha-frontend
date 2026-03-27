'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { Plus, Edit, Trash2, Home, Loader2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

import { roomModel } from '@/services/models/roomModel'
import { productModel } from '@/services/models/productModel'
import { Product, Room } from '@/types'
import { RoomType } from '@/types/model/room'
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
  AdminDynamicForm,
  AdminDynamicFormSectionConfig,
} from '@/components/Admin/AdminDynamicForm'

const PAGE_SIZE = 10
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

const toSafeNumber = (value: unknown, fallback = 0) => {
  const normalized = String(value ?? '')
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : fallback
}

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

const extractRoomProducts = (room?: Room | null): RoomProductFormItem[] => {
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

interface RoomTableProps {
  rooms: Room[]
  loading: boolean
  onEdit: (room: Room) => void
  onDelete: (room: Room) => void
}

const RoomTable = ({ rooms, loading, onEdit, onDelete }: RoomTableProps) => {
  const columns = useMemo(
    () => [
      {
        name: 'Bộ phòng',
        render: (room: Room) => {
          const imageUrl = (room.images || [])[0]?.image_url

          return (
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden">
                {imageUrl ? (
                  <img
                    alt={room.name}
                    className="h-full w-full object-cover"
                    src={imageUrl}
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
        render: (room: Room) => (
          <div className="flex items-center gap-1.5 font-semibold text-slate-600">
            {ROOM_TYPE_LABELS[room.room_type] || 'Không xác định'}
          </div>
        ),
      },
      {
        name: 'Giá tiêu chuẩn',
        render: (room: Room) => (
          <div className="space-y-0.5">
            <p className="font-bold text-slate-900">
              {Number(room.origin_price)?.toLocaleString('vi-VN')}{' '}
              {room.currency}
            </p>
            {room.room_discount > 0 && (
              <Badge className="text-[10px]" type="error">
                -{room.room_discount}%
              </Badge>
            )}
          </div>
        ),
      },
      {
        name: 'Tình trạng',
        render: (room: Room) => (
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
        render: (room: Room) => (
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
  availableProducts,
  onSuccess,
}: {
  isOpen: boolean
  onOpenChange: (value: boolean) => void
  selectedRoom: Room | null
  availableProducts: Product[]
  onSuccess: () => Promise<void>
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [productItems, setProductItems] = useState<RoomProductFormItem[]>([])
  const [roomTypeValue, setRoomTypeValue] = useState<RoomType | ''>('')
  const [previews, setPreviews] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isEditMode = Boolean(selectedRoom)

  const productStockMap = useMemo(
    () =>
      new Map(
        availableProducts.map((product) => [
          product.public_id,
          Number(product.quantity) || 0,
        ]),
      ),
    [availableProducts],
  )

  const productsMatchedRoomType = useMemo(() => {
    if (!roomTypeValue) return []
    return availableProducts.filter((product) =>
      isProductMatchedRoomType(product, roomTypeValue as RoomType),
    )
  }, [availableProducts, roomTypeValue])

  useEffect(() => {
    if (!isOpen) return
    setRoomTypeValue((selectedRoom?.room_type as RoomType | undefined) || '')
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const form = e.currentTarget
    const formData = new FormData(form)
    const rawData: any = {}
    formData.forEach((value, key) => {
      rawData[key] = value
    })

    try {
      if (!roomTypeValue) {
        toast.error('Vui lòng chọn loại phòng trước khi thêm sản phẩm!')
        setIsSubmitting(false)
        return
      }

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
        setIsSubmitting(false)
        return
      }

      const roomData: any = {
        name: String(rawData.name).trim(),
        description: String(rawData.description).trim() || null,
        room_type: roomTypeValue as RoomType,
        origin_price: toSafeNumber(rawData.origin_price, 0),
        currency: String(rawData.currency) || 'VND',
        room_discount: toSafeNumber(rawData.room_discount, 0),
        rate: toSafeNumber(rawData.rate, 5.0),
        products: normalizedProducts,
      }

      if (!roomData.name) {
        toast.error('Vui lòng nhập tên bộ phòng!')
        setIsSubmitting(false)
        return
      }

      if (roomData.origin_price < 0) {
        toast.error('Giá tiêu chuẩn không được âm!')
        setIsSubmitting(false)
        return
      }

      if (selectedRoom) {
        const updatePayload: any = {
          ...roomData,
          // Update DTO reuses Create DTO transform logic; stringify keeps nested products stable.
          products: JSON.stringify(roomData.products || []),
        }

        const [, err] = await roomModel.update(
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
        payload.append('products', JSON.stringify(roomData.products || []))

        previews
          .map((item) => item.file)
          .filter(Boolean)
          .forEach((file) => payload.append('images', file))

        const [, err] = await roomModel.createWithFiles(payload)
        if (err) throw new Error(err.message || 'Thêm mới thất bại')
        toast.success('Thêm mới thành công!')
      }

      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi')
    } finally {
      setIsSubmitting(false)
    }
  }

  const roomFormSections: AdminDynamicFormSectionConfig[] = [
    {
      key: 'name',
      fields: [
        {
          key: 'name',
          kind: 'input',
          label: 'Tên bộ phòng',
          required: true,
          inputProps: {
            'aria-label': 'Tên bộ phòng',
            defaultValue: selectedRoom?.name,
            id: 'form-name',
            name: 'name',
            placeholder: 'VD: Modern Living Room Set',
            required: true,
          },
        },
      ],
    },
    {
      key: 'room-type',
      fields: [
        {
          key: 'room_type',
          kind: 'custom',
          label: 'Loại phòng',
          required: true,
          note: isEditMode ? (
            <p className="text-[10px] text-slate-500 ml-1">
              Không thể đổi loại phòng khi cập nhật.
            </p>
          ) : undefined,
          render: () => (
            <div className="relative">
              <select
                aria-label="Loại phòng"
                className="w-full appearance-none bg-slate-50 border-2 border-transparent px-5 py-3.5 pr-10 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                disabled={isEditMode}
                id="form-room_type"
                name="room_type"
                value={roomTypeValue}
                required
                onChange={(e) =>
                  setRoomTypeValue(e.target.value as RoomType | '')
                }
              >
                <option value="">Chọn loại phòng</option>
                {Object.entries(ROOM_TYPE_LABELS).map(([type, label]) => (
                  <option key={type} value={type}>
                    {label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M19 9l-7 7-7-7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          ),
        },
      ],
    },
    {
      key: 'room-products',
      fields: [
        {
          key: 'products',
          kind: 'custom',
          label: 'Sản phẩm trong bộ phòng',
          render: () => (
            <RoomProductSelector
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
          ),
        },
      ],
    },
    {
      key: 'rate',
      fields: [
        {
          key: 'rate',
          kind: 'input',
          label: 'Đánh giá (⭐)',
          inputProps: {
            'aria-label': 'Đánh giá',
            defaultValue: selectedRoom?.rate || 5.0,
            id: 'form-rate',
            max: '5',
            min: '0',
            name: 'rate',
            step: '0.1',
            type: 'number',
          },
        },
      ],
    },
    {
      key: 'price-currency',
      columns: 2,
      fields: [
        {
          key: 'origin_price',
          kind: 'input',
          label: 'Giá tiêu chuẩn',
          required: true,
          inputProps: {
            'aria-label': 'Giá tiêu chuẩn',
            defaultValue: selectedRoom?.origin_price,
            id: 'form-origin_price',
            min: '0',
            name: 'origin_price',
            placeholder: '0',
            step: '1000',
            type: 'number',
            required: true,
          },
        },
        {
          key: 'currency',
          kind: 'input',
          label: 'Loại tiền',
          inputProps: {
            'aria-label': 'Loại tiền',
            defaultValue: selectedRoom?.currency || 'VND',
            id: 'form-currency',
            name: 'currency',
          },
        },
      ],
    },
    {
      key: 'discount-store',
      columns: 2,
      fields: [
        {
          key: 'room_discount',
          kind: 'input',
          label: 'Giảm giá (%)',
          inputProps: {
            'aria-label': 'Giảm giá (%)',
            defaultValue: selectedRoom?.room_discount || 0,
            id: 'form-room_discount',
            max: '100',
            min: '0',
            name: 'room_discount',
            step: '1',
            type: 'number',
          },
        },
        {
          key: 'store',
          kind: 'input',
          label: 'Cửa hàng',
          inputProps: {
            'aria-label': 'Cửa hàng',
            defaultValue: selectedRoom?.store,
            id: 'form-store',
            name: 'store',
          },
        },
      ],
    },
    {
      key: 'description',
      fields: [
        {
          key: 'description',
          kind: 'textarea',
          label: 'Mô tả',
          textareaProps: {
            'aria-label': 'Mô tả',
            className: 'font-bold',
            defaultValue: selectedRoom?.description ?? '',
            id: 'form-description',
            name: 'description',
            placeholder: 'Mô tả chi tiết về bộ phòng...',
            rows: 3,
          },
        },
      ],
    },
  ]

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
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase">
                  {selectedRoom ? 'Cập nhật' : 'Thêm mới'} bộ phòng
                </h2>
              </div>

              <AdminDynamicForm sections={roomFormSections} />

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
  const [rooms, setRooms] = useState<Room[]>([])
  const [availableProducts, setAvailableProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadRooms = useCallback(async () => {
    setLoading(true)

    const [roomsRes, productsRes] = await Promise.all([
      roomModel.getAllNoPaginate(),
      productModel.getAll({ page: 1, limit: 500, sortBy: 'id', order: 'DESC' }),
    ])

    const [roomData, roomError] = roomsRes
    const [productData, productError] = productsRes

    if (roomError) {
      toast.error(roomError.message || 'Lỗi tải danh sách room')
    } else if (roomData) {
      setRooms(roomData)
    }

    if (productError) {
      toast.error(productError.message || 'Lỗi tải danh sách sản phẩm')
    } else {
      const items = Array.isArray(productData)
        ? productData
        : (productData as any)?.items || (productData as any)?.data || []
      setAvailableProducts(items)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, roomTypeFilter])

  /* ---------- Filtering & Pagination ---------- */
  const normalizedSearchTerm = String(searchTerm || '').toLowerCase()

  const filteredRooms = rooms.filter((room) => {
    const roomName = String(room?.name || '').toLowerCase()
    const roomCode = String(room?.code || '').toLowerCase()

    const matchSearch =
      roomName.includes(normalizedSearchTerm) ||
      roomCode.includes(normalizedSearchTerm)
    const matchType = roomTypeFilter ? room.room_type === roomTypeFilter : true
    return matchSearch && matchType
  })

  const paginatedRooms = filteredRooms.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )
  const totalPages = Math.ceil(filteredRooms.length / PAGE_SIZE)

  /* ---------- Actions ---------- */
  const handleAddRoom = () => {
    setSelectedRoom(null)
    setIsFormOpen(true)
  }

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room)
    setIsFormOpen(true)
  }

  const handleDeleteRoom = (room: Room) => {
    setSelectedRoom(room)
    setIsDeleteOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedRoom) return
    setIsDeleting(true)

    const [, err] = await roomModel.delete(String(selectedRoom.public_id))
    if (err) {
      toast.error(err.message || 'Xóa thất bại')
    } else {
      toast.success('Xóa thành công!')
      setIsDeleteOpen(false)

      // Giữ UX nhất quán với trang product: nếu xóa item cuối của trang thì lùi trang.
      if (paginatedRooms.length === 1 && page > 1) {
        setPage((prev) => prev - 1)
      } else {
        loadRooms()
      }
    }
    setIsDeleting(false)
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
        resultCount={filteredRooms.length}
        resultLabel="bộ phòng"
        searchAriaLabel="Tìm kiếm bộ phòng"
        searchPlaceholder="Tìm kiếm bộ phòng..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />
      <AdminTableSection
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      >
        <RoomTable
          loading={loading}
          rooms={paginatedRooms}
          onDelete={handleDeleteRoom}
          onEdit={handleEditRoom}
        />
      </AdminTableSection>

      <RoomFormDialog
        availableProducts={availableProducts}
        isOpen={isFormOpen}
        selectedRoom={selectedRoom}
        onOpenChange={setIsFormOpen}
        onSuccess={loadRooms}
      />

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

'use client'

import { useCallback, useMemo, useRef, useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

import { roomSetModel } from '@/services/models/roomsetModel'
import { productModel } from '@/services/models/productModel'
import { Product, RoomSet } from '@/types'
import { RoomType } from '@/types/model/roomset'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { RoomImageGallerySection } from '@/components/Admin/RoomImageGallerySection'
import {
  RoomProductSelector,
  RoomProductFormItem,
} from '@/components/Admin/RoomProductSelector'
import {
  AdminDynamicForm,
  AdminDynamicFormSectionConfig,
} from '@/components/Admin/AdminDynamicForm'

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

const PRODUCT_CATALOG_PAGE_SIZE = 100

const extractProductsFromListResponse = (data: unknown): Product[] => {
  if (!data) return []
  if (Array.isArray(data)) return data as Product[]
  const obj = data as { data?: unknown; items?: unknown }
  if (Array.isArray(obj.data)) return obj.data as Product[]
  if (Array.isArray(obj.items)) return obj.items as Product[]
  return []
}

interface RoomFormDialogProps {
  isOpen: boolean
  onOpenChange: (value: boolean) => void
  selectedRoom: RoomSet | null
  onSuccess: () => void
}

export default function RoomFormDialog({
  isOpen,
  onOpenChange,
  selectedRoom,
  onSuccess,
}: RoomFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [productItems, setProductItems] = useState<RoomProductFormItem[]>([])
  const [roomTypeValue, setRoomTypeValue] = useState<RoomType | ''>('')
  const [previews, setPreviews] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [searchedProducts, setSearchedProducts] = useState<Product[]>([])
  const [productSearchLoading, setProductSearchLoading] = useState(false)

  const isEditMode = Boolean(selectedRoom)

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
      key: 'discounted-room-price-preview',
      fields: [
        {
          key: 'discounted_room_price',
          kind: 'custom',
          label: 'Giá sau giảm',
          render: () => (
            <div className="rounded-md border border-brand-mint/20 bg-brand-mint/5 px-5 py-3.5">
              <p className="text-sm font-black text-brand-mint">
                {formatAdminPrice(
                  getDiscountedRoomPrice(selectedRoom),
                  selectedRoom?.currency || 'VND',
                )}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Tính từ giá tiêu chuẩn và % giảm giá hiện tại của bộ phòng.
              </p>
            </div>
          ),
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

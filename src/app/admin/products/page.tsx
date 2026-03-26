'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Image as ImageIcon,
  FolderTree,
  Info,
  X,
  Camera,
  Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { productModel } from '@/services/models/productModel'
import { categoryModel } from '@/services/models/categoryModel'
import { imageModel } from '@/services/models/imageModel'
import { Product, Category } from '@/types'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { Pagination } from '@/components/Pagination'

const MAX_IMAGES = 10
const PAGE_SIZE = 10

// --- UTILS & STATIC CONFIG ---
const isProductNew = (product: any) => {
  if (product.is_new !== undefined) return product.is_new
  if (!product.createdAt) return false
  const diffDays = Math.ceil(
    Math.abs(Date.now() - new Date(product.createdAt).getTime()) / 86400000,
  )
  return diffDays <= 30
}

// --- SUB-COMPONENTS ---
const ProductHeader = ({ onAddClick }: { onAddClick: () => void }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6">
    <div>
      <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
        Kho sản phẩm
      </h1>
      <p className="text-slate-500 font-medium">
        Quản lý danh mục, hình ảnh và trạng thái kho hàng.
      </p>
    </div>
    <button
      className="flex items-center gap-2 rounded-2xl bg-brand-mint px-6 py-4 text-sm font-black text-white shadow-xl shadow-brand-mint/30 hover:bg-brand-mint/90 transition-all"
      onClick={onAddClick}
    >
      <Plus className="h-5 w-5 stroke-[3px]" /> THÊM MỚI
    </button>
  </div>
)

interface ProductSearchProps {
  value: string
  onChange: (value: string) => void
  categories: Category[]
  selectedCategory: string
  onCategoryChange: (categoryId: string) => void
}

const ProductSearch = ({
  value,
  onChange,
  categories,
  selectedCategory,
  onCategoryChange,
}: ProductSearchProps) => (
  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-4">
    <div className="relative flex-1">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
      <span className="sr-only">Tìm kiếm sản phẩm</span>
      <input
        aria-label="Tìm kiếm sản phẩm"
        className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 pl-12 pr-4 text-sm font-medium focus:border-brand-mint focus:outline-none transition-all"
        id="searchProduct"
        placeholder="Tìm kiếm sản phẩm..."
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
    <div className="sm:w-64 relative">
      <span className="sr-only">Lọc theo danh mục</span>
      <select
        aria-label="Lọc theo danh mục"
        className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 px-5 text-sm font-bold text-slate-700 focus:border-brand-mint focus:outline-none transition-all appearance-none cursor-pointer"
        id="filterCategory"
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="">Tất cả danh mục</option>
        {categories.map((c) => (
          <option key={c.id} value={String(c.id)}>
            {c.name}
          </option>
        ))}
      </select>
      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg
          className="h-4 w-4 text-slate-400"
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
  </div>
)

interface ProductTableProps {
  products: Product[]
  categories: Category[]
  loading: boolean
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

const ProductTable = ({
  products,
  categories,
  loading,
  onEdit,
  onDelete,
}: ProductTableProps) => {
  const columns = useMemo(
    () => [
      {
        name: 'Sản phẩm',
        render: (product: Product) => {
          let imageUrl = product.images?.[0]?.image_url || product.image_url

          // TỐI ƯU ẢNH CLOUDINARY: Ép Cloudinary trả về ảnh thumbnail siêu nhẹ 100x100
          if (imageUrl && imageUrl.includes('cloudinary.com')) {
            imageUrl = imageUrl.replace(
              '/upload/',
              '/upload/w_100,h_100,c_fill,q_auto,f_auto/',
            )
          }

          return (
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                {imageUrl ? (
                  <img
                    alt={product.name}
                    className="h-full w-full object-cover"
                    src={imageUrl}
                  />
                ) : (
                  <Package className="h-6 w-6 text-slate-300" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-slate-900">{product.name}</p>
                  {isProductNew(product) && (
                    <Badge className="text-[10px]" type="success">
                      NEW
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium uppercase">
                  SKU: {product.code || 'N/A'}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        name: 'Danh mục',
        render: (p: Product) => {
          let categoryDisplay = 'Chưa phân loại'
          if (p.category) {
            if (typeof p.category === 'object' && (p.category as any).name) {
              categoryDisplay = (p.category as any).name
            } else {
              const matchedCat = categories.find(
                (c) => String(c.id) === String(p.category),
              )
              if (matchedCat) categoryDisplay = matchedCat.name
            }
          }
          return (
            <div className="flex items-center gap-1.5 font-semibold text-slate-600">
              <FolderTree className="h-3.5 w-3.5 text-slate-400" />{' '}
              {categoryDisplay}
            </div>
          )
        },
      },
      {
        name: 'Giá niêm yết',
        render: (p: Product) => (
          <div className="space-y-0.5">
            <p className="font-bold text-slate-900">
              {Number(p.origin_price)?.toLocaleString('vi-VN')}
              {p.currency}
            </p>
            {p.sales > 0 && (
              <Badge className="text-[10px]" type="error">
                -{p.sales}%
              </Badge>
            )}
          </div>
        ),
      },
      {
        name: 'Kho hàng',
        render: (p: Product) => {
          let badgeType: 'success' | 'warning' | 'error' = 'error'
          if (p.quantity > 10) badgeType = 'success'
          else if (p.quantity > 0) badgeType = 'warning'

          return (
            <div className="space-y-1">
              <Badge type={badgeType}>
                {p.quantity > 0 ? `${p.quantity} sản phẩm` : 'Hết hàng'}
              </Badge>
              <p className="text-[10px] text-slate-500 uppercase flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                {p.material}
              </p>
            </div>
          )
        },
      },
      {
        name: '',
        className: 'text-right',
        render: (p: Product) => (
          <div className="flex items-center justify-end gap-2">
            <button
              aria-label="Sửa sản phẩm"
              className="p-2 text-slate-400 hover:text-brand-mint"
              onClick={() => onEdit(p)}
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              aria-label="Xóa sản phẩm"
              className="p-2 text-slate-400 hover:text-rose-500"
              onClick={() => onDelete(p)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete, categories],
  )

  return <Table columns={columns} data={products} isFirstLoading={loading} />
}

// --- MAIN DIALOGS ---
const ProductFormDialog = ({
  isOpen,
  onOpenChange,
  selectedProduct,
  categories,
  onSuccess,
}: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [previews, setPreviews] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setPreviews(
        selectedProduct?.images?.map((img: any) => ({
          url: img.image_url,
          id: img.id,
          public_id: img.public_id,
        })) || [],
      )
    }
  }, [isOpen, selectedProduct])

  useEffect(() => {
    return () =>
      previews.forEach(
        (p) => p.url.startsWith('blob:') && URL.revokeObjectURL(p.url),
      )
  }, [previews])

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
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeImage = (index: number) => {
    const target = previews[index]
    if (target.url.startsWith('blob:')) URL.revokeObjectURL(target.url)
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formElement = e.currentTarget
    const formData = new FormData(formElement)

    try {
      const categoryName = String(formData.get('category') || '').trim()
      if (!categoryName) {
        toast.error('Vui lòng nhập tên danh mục!')
        setIsSubmitting(false)
        return
      }

      const targetId = selectedProduct?.public_id || selectedProduct?.id

      if (selectedProduct) {
        // LUỒNG UPDATE: Chỉ gửi JSON theo chuẩn của NestJS UpdateProductDto
        const updateData: any = {
          name: String(formData.get('name') || ''),
          code: String(formData.get('code') || ''),
          description: String(formData.get('description') || ''),
          origin_price: Number(formData.get('origin_price')) || 0,
          quantity: Number(formData.get('quantity')) || 0,
          currency: String(formData.get('currency') || 'VNĐ'),
          sales: Number(formData.get('sales')) || 0,
          warranty: String(formData.get('warranty') || ''),
          size: String(formData.get('size') || ''),
          store: Number(formData.get('store')) || 1,
          material: String(formData.get('material') || ''),
          rate: Number(formData.get('rate')) || 5,
          category: categoryName,
        }

        const [, err] = await productModel.update(updateData, String(targetId))
        if (err) throw new Error(err.message || 'Cập nhật thất bại')
        toast.success('Cập nhật thành công!')
      } else {
        // LUỒNG CREATE: Gửi FormData chứa text và Files để NestJS Interceptor bắt
        const newFiles = previews.map((p) => p.file).filter(Boolean) as File[]
        newFiles.forEach((file) => {
          formData.append('images', file)
        })

        // Gửi thẳng FormData lên (Axios tự động set header multipart/form-data)
        const [, err] = await productModel.create(formData as any)
        if (err) throw new Error(err.message || 'Thêm mới thất bại')
        toast.success('Thêm mới thành công!')
      }

      onOpenChange(false)
      onSuccess() // Tải lại bảng
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInitialCategoryName = () => {
    if (!selectedProduct?.category) return ''
    if (typeof selectedProduct.category === 'object')
      return (selectedProduct.category as any).name || ''
    const matched = categories.find(
      (c: Category) => String(c.id) === String(selectedProduct.category),
    )
    return matched ? matched.name : ''
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-[70vw] p-0 overflow-hidden rounded-3xl border-none shadow-2xl"
      >
        <DialogTitle className="sr-only">
          {selectedProduct ? 'Cập nhật' : 'Thêm mới'} sản phẩm
        </DialogTitle>
        <div className="grid grid-cols-1 md:grid-cols-5 h-[85vh]">
          {/* Cột trái: Gallery */}
          <div className="md:col-span-2 bg-slate-50 border-r border-slate-200 p-8 overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">
                Gallery ({previews.length}/{MAX_IMAGES})
              </h3>

              {/* Chỉ cho phép thêm ảnh mới khi Tạo mới, Update backend không nhận file */}
              {!selectedProduct && (
                <button
                  aria-label="Tải ảnh lên"
                  className={`p-2 rounded-xl border border-slate-200 ${
                    previews.length >= MAX_IMAGES
                      ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                      : 'bg-white text-slate-600 hover:text-brand-mint'
                  }`}
                  type="button"
                  onClick={() =>
                    previews.length < MAX_IMAGES &&
                    fileInputRef.current?.click()
                  }
                >
                  <Plus className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {previews.map((p, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square rounded-2xl bg-white border border-slate-200 overflow-hidden group"
                >
                  <img
                    alt="Preview"
                    className="h-full w-full object-cover"
                    src={p.url}
                  />
                  {!selectedProduct && (
                    <button
                      aria-label="Xóa ảnh"
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-rose-500 transition-all"
                      type="button"
                      onClick={() => removeImage(idx)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  {idx === 0 && (
                    <div className="absolute bottom-2 left-2 bg-brand-mint text-white text-[8px] font-black px-2 py-0.5 rounded-full">
                      MAIN
                    </div>
                  )}
                </div>
              ))}

              {!selectedProduct && previews.length < MAX_IMAGES && (
                <button
                  aria-label="Thêm ảnh"
                  className="aspect-square border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:bg-brand-mint/5 cursor-pointer"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-8 w-8 mb-2" />
                  <span className="text-[10px] font-bold uppercase">
                    Thêm ảnh
                  </span>
                </button>
              )}
            </div>

            <span className="sr-only">Upload file ảnh</span>
            <input
              ref={fileInputRef}
              accept="image/*"
              aria-label="Upload file ảnh"
              className="hidden"
              id="uploadImages"
              type="file"
              multiple
              onChange={handleFileChange}
            />
          </div>

          {/* Cột phải: Form */}
          <div className="md:col-span-3 bg-white p-10 overflow-y-auto">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase">
                  {selectedProduct ? 'Cập nhật' : 'Thêm mới'} sản phẩm
                </h2>
                <button
                  aria-label="Đóng form"
                  type="button"
                  onClick={() => onOpenChange(false)}
                >
                  <X className="h-6 w-6 text-slate-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Tên sản phẩm *
                  </p>
                  <input
                    aria-label="Tên sản phẩm"
                    className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    defaultValue={selectedProduct?.name}
                    id="form-name"
                    name="name"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Mã SKU
                    </p>
                    <input
                      aria-label="Mã SKU"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                      defaultValue={selectedProduct?.code}
                      id="form-code"
                      name="code"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Danh mục *
                    </p>
                    {/* Đã đổi name="category_name" thành name="category" để chuẩn hóa theo Backend */}
                    <input
                      aria-label="Danh mục"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                      defaultValue={getInitialCategoryName()}
                      id="form-category"
                      list="category-list"
                      name="category"
                      placeholder="Nhập tên danh mục..."
                      required
                    />
                    <datalist id="category-list">
                      {categories.map((c: Category) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Giá *
                    </p>
                    {/* Đã đổi name="price" thành name="origin_price" để khớp Backend CreateProductDto */}
                    <input
                      aria-label="Giá"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold"
                      defaultValue={selectedProduct?.origin_price}
                      id="form-price"
                      name="origin_price"
                      type="number"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Tiền tệ
                    </p>
                    <select
                      aria-label="Tiền tệ"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold appearance-none"
                      defaultValue={selectedProduct?.currency || 'VNĐ'}
                      id="form-currency"
                      name="currency"
                    >
                      <option value="VNĐ">VNĐ</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Sale (%)
                    </p>
                    <input
                      aria-label="Sale (%)"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold text-rose-500"
                      defaultValue={selectedProduct?.sales || 0}
                      id="form-sales"
                      name="sales"
                      type="number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Số lượng
                    </p>
                    <input
                      aria-label="Số lượng"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold"
                      defaultValue={selectedProduct?.quantity || 0}
                      id="form-quantity"
                      name="quantity"
                      type="number"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Cửa hàng
                    </p>
                    <input
                      aria-label="Cửa hàng"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold"
                      defaultValue={selectedProduct?.store || 1}
                      id="form-store"
                      name="store"
                      type="number"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Rate
                    </p>
                    <input
                      aria-label="Rate"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold text-amber-500"
                      defaultValue={selectedProduct?.rate || 5}
                      id="form-rate"
                      name="rate"
                      step="0.1"
                      type="number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Kích thước
                    </p>
                    <input
                      aria-label="Kích thước"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold"
                      defaultValue={selectedProduct?.size || ''}
                      id="form-size"
                      name="size"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Chất liệu
                    </p>
                    <input
                      aria-label="Chất liệu"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold"
                      defaultValue={selectedProduct?.material || ''}
                      id="form-material"
                      name="material"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Bảo hành
                    </p>
                    <input
                      aria-label="Bảo hành"
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold"
                      defaultValue={selectedProduct?.warranty || ''}
                      id="form-warranty"
                      name="warranty"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Mô tả
                  </p>
                  <textarea
                    aria-label="Mô tả"
                    className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-medium resize-none"
                    defaultValue={selectedProduct?.description || ''}
                    id="form-description"
                    name="description"
                    rows={3}
                  />
                </div>
              </div>

              <button
                className="w-full rounded-2xl bg-slate-900 py-4 text-white font-black shadow-xl hover:bg-slate-800 disabled:opacity-50 transition-all uppercase flex items-center justify-center gap-2"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
                {selectedProduct ? 'Cập nhật sản phẩm' : 'Thêm vào hệ thống'}
              </button>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// --- MAIN PAGE COMPONENT ---
export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  // TỐI ƯU HIỆU NĂNG: Lấy totalItems từ Backend (pData.meta)
  const [totalItems, setTotalItems] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [categoryFilter, setCategoryFilter] = useState('')
  const [page, setPage] = useState(1)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // HOOK DEBOUNCE
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, categoryFilter])

  // LẤY DATA (CHUẨN NESTJS PAGINATED RESULT)
  const loadData = useCallback(async () => {
    setLoading(true)

    const queryParams: any = {
      page,
      limit: PAGE_SIZE,
    }
    if (searchTerm) queryParams.search = searchTerm
    if (categoryFilter) queryParams.category = categoryFilter

    const [[pData, pErr], [cData, cErr]] = await Promise.all([
      productModel.getAll(queryParams),
      // ĐÃ SỬA: Gọi getAllNoPaginate và pass display 'all' để lấy mọi category kể cả ẩn
      categoryModel.getAllNoPaginate({ display: 'all' }),
    ])

    if (pErr) setError(pErr.message || 'Không tải được sản phẩm')
    else if (pData) {
      const items = Array.isArray(pData)
        ? pData
        : (pData as any).items || (pData as any).data || []
      setProducts(items)

      // SỬA LỖI ĐỌC DỮ LIỆU: Lấy biến đếm từ object "meta" của NestJS trả về
      const total =
        (pData as any).meta?.totalItems ||
        (pData as any).meta?.total ||
        items.length
      setTotalItems(total)
    }

    if (!cErr && cData)
      setCategories(Array.isArray(cData) ? cData : (cData as any).items || [])
    setLoading(false)
  }, [page, searchTerm, categoryFilter])

  useEffect(() => {
    loadData()
  }, [loadData])

  const confirmDelete = async () => {
    // Gọi API xóa thông qua public_id
    const targetId = productToDelete?.public_id || productToDelete?.id
    if (!targetId) return

    setIsDeleting(true)
    try {
      // Vì backend Service .remove() không xóa ảnh Cloudinary, frontend gọi phụ để dọn dẹp
      const publicIds = productToDelete?.images
        ?.map((img) => img.public_id)
        .filter(Boolean) as string[]
      if (publicIds && publicIds.length > 0) {
        await imageModel.deleteCloudinary(publicIds)
      }

      const [, err] = await productModel.delete(String(targetId))
      if (err) throw new Error(err.message || 'Xóa thất bại')

      toast.success('Đã xóa sản phẩm')
      setIsDeleteOpen(false)

      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1)
      } else {
        loadData()
      }
    } catch (err: any) {
      toast.error(err.message || 'Xóa thất bại')
    } finally {
      setIsDeleting(false)
    }
  }

  let productsContent

  if (error) {
    productsContent = (
      <div className="p-20 text-center">
        <Info className="h-10 w-10 text-rose-500 mx-auto mb-4" />
        <h3 className="font-black text-slate-900 mb-4">{error}</h3>
        <button
          className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black"
          onClick={loadData}
        >
          THỬ LẠI
        </button>
      </div>
    )
  } else if (!loading && products.length === 0) {
    productsContent = (
      <div className="p-20 text-center flex flex-col items-center justify-center h-full">
        <Package className="h-12 w-12 text-slate-200 mb-4" />
        <h3 className="text-xl font-black text-slate-900 mb-2 uppercase">
          Không có sản phẩm nào
        </h3>
        <p className="text-slate-500 font-medium max-w-xs mx-auto">
          Không tìm thấy sản phẩm nào khớp với tiêu chí tìm kiếm của bạn.
          {searchTerm || categoryFilter
            ? ' Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'
            : ' Hãy bắt đầu bằng cách thêm sản phẩm mới.'}
        </p>
      </div>
    )
  } else {
    productsContent = (
      <ProductTable
        categories={categories}
        loading={loading}
        products={products}
        onDelete={(p: Product) => {
          setProductToDelete(p)
          setIsDeleteOpen(true)
        }}
        onEdit={(p: Product) => {
          setSelectedProduct(p)
          setIsFormOpen(true)
        }}
      />
    )
  }

  return (
    <div className="space-y-8">
      <ProductHeader
        onAddClick={() => {
          setSelectedProduct(null)
          setIsFormOpen(true)
        }}
      />

      <ProductSearch
        categories={categories}
        selectedCategory={categoryFilter}
        value={searchInput}
        onCategoryChange={setCategoryFilter}
        onChange={setSearchInput}
      />

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden min-h-[400px]">
        {productsContent}
      </div>

      <Pagination
        currentPage={page}
        scrollToTop={false}
        totalPages={Math.ceil(totalItems / PAGE_SIZE)}
        onPageChange={setPage}
      />

      <ProductFormDialog
        categories={categories}
        isOpen={isFormOpen}
        selectedProduct={selectedProduct}
        onOpenChange={setIsFormOpen}
        onSuccess={loadData}
      />

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="max-w-md p-10 rounded-3xl border-none"
        >
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
              <Trash2 className="h-8 w-8 text-rose-500" />
            </div>
            <DialogTitle className="text-xl font-black text-slate-900 mb-2">
              Xác nhận xóa?
            </DialogTitle>
            <p className="text-slate-500 text-sm mb-8">
              Sản phẩm{' '}
              <span className="font-bold text-slate-900">
                {productToDelete?.name}
              </span>{' '}
              sẽ bị xóa vĩnh viễn.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                aria-label="Hủy xóa"
                className="py-3 font-bold text-slate-400 hover:text-slate-600 transition-all uppercase text-xs"
                onClick={() => setIsDeleteOpen(false)}
              >
                Hủy
              </button>
              <button
                aria-label="Xác nhận xóa"
                className="py-3 bg-rose-500 text-white rounded-xl font-black shadow-lg shadow-rose-500/30 hover:bg-rose-600 disabled:opacity-50 transition-all uppercase text-xs"
                disabled={isDeleting}
                onClick={confirmDelete}
              >
                Xóa ngay
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

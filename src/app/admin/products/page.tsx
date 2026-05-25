'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import {
  Plus,
  Edit,
  Trash2,
  Package,
  Image as ImageIcon,
  FolderTree,
  Info,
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
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import { RoomImageGallerySection } from '@/components/Admin/RoomImageGallerySection'
import {
  AdminDynamicForm,
  AdminDynamicFormSectionConfig,
} from '@/components/Admin/AdminDynamicForm'
import {
  ADMIN_PAGE_SIZE,
  extractAdminItems,
  getAdminTotalPages,
  normalizeAdminPagination,
} from '@/utils/admin-pagination'

const MAX_IMAGES = 10
const PAGE_SIZE = ADMIN_PAGE_SIZE

// --- UTILS & STATIC CONFIG ---
const isProductNew = (product: any) => {
  if (product.is_new !== undefined) return product.is_new
  if (!product.createdAt) return false
  const diffDays = Math.ceil(
    Math.abs(Date.now() - new Date(product.createdAt).getTime()) / 86400000,
  )
  return diffDays <= 30
}

const formatCategoryName = (value?: string | null) => {
  const name = String(value || '').trim()
  if (!name) return ''
  return name.charAt(0).toUpperCase() + name.slice(1)
}

const getDiscountedProductPrice = (product?: Partial<Product> | null) => {
  const originPrice = Number(product?.origin_price || 0)
  const sale = Number(product?.sales || 0)
  return sale > 0 ? originPrice * (1 - sale / 100) : originPrice
}

const formatAdminPrice = (value: number, currency?: string) =>
  `${Number(value || 0).toLocaleString('vi-VN')} ${currency || 'VNĐ'}`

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
  const categoryNameById = useMemo(() => {
    return new Map(
      categories.map((category) => [
        String(category.id),
        formatCategoryName(category.name),
      ]),
    )
  }, [categories])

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
              <div className="h-12 w-12 rounded-md bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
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
              categoryDisplay = formatCategoryName((p.category as any).name)
            } else {
              const matchedCategoryName = categoryNameById.get(
                String(p.category),
              )
              if (matchedCategoryName) categoryDisplay = matchedCategoryName
            }
          }
          return (
            <div className="flex items-center gap-1.5 font-semibold text-slate-600">
              <FolderTree className="h-3.5 w-3.5 text-slate-400" />
              {categoryDisplay}
            </div>
          )
        },
      },
      {
        name: 'Giá bán',
        render: (p: Product) => {
          const hasSale = Number(p.sales || 0) > 0

          return (
            <div className="space-y-0.5">
              <p className="font-bold text-brand-mint">
                {formatAdminPrice(getDiscountedProductPrice(p), p.currency)}
              </p>
              {hasSale && (
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-slate-400 line-through">
                    {formatAdminPrice(Number(p.origin_price || 0), p.currency)}
                  </p>
                  <Badge className="text-[10px]" type="error">
                    -{p.sales}%
                  </Badge>
                </div>
              )}
            </div>
          )
        },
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
    [onEdit, onDelete, categoryNameById],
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
  const [priceValue, setPriceValue] = useState('')
  const [currencyValue, setCurrencyValue] = useState('VNĐ')
  const [saleValue, setSaleValue] = useState('0')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const liveDiscountedPrice = getDiscountedProductPrice({
    origin_price: Number(priceValue || 0),
    sales: Number(saleValue || 0),
  } as Partial<Product>)

  useEffect(() => {
    if (isOpen) {
      setPriceValue(String(selectedProduct?.origin_price || ''))
      setCurrencyValue(selectedProduct?.currency || 'VNĐ')
      setSaleValue(String(selectedProduct?.sales || 0))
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

      if (selectedProduct) {
        const targetPublicId = selectedProduct.public_id
        if (!targetPublicId) {
          toast.error('Thiếu public_id sản phẩm, không thể cập nhật.')
          setIsSubmitting(false)
          return
        }

        const updateFd = new FormData(formElement)
        const newFiles = previews.map((p) => p.file).filter(Boolean) as File[]
        newFiles.forEach((file) => {
          updateFd.append('images', file)
        })

        const [, err] = await productModel.updateWithFiles(
          updateFd,
          String(targetPublicId),
        )
        if (err) throw new Error(err.message || 'Cập nhật thất bại')
        toast.success('Cập nhật thành công!')
      } else {
        const newFiles = previews.map((p) => p.file).filter(Boolean) as File[]
        newFiles.forEach((file) => {
          formData.append('images', file)
        })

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
      return String((selectedProduct.category as any).name || '').trim()
    const matched = categories.find(
      (c: Category) => String(c.id) === String(selectedProduct.category),
    )
    return matched ? String(matched.name || '').trim() : ''
  }

  const productFormSections: AdminDynamicFormSectionConfig[] = [
    {
      key: 'name',
      fields: [
        {
          key: 'name',
          kind: 'input',
          label: 'Tên sản phẩm',
          required: true,
          inputProps: {
            'aria-label': 'Tên sản phẩm',
            defaultValue: selectedProduct?.name,
            id: 'form-name',
            name: 'name',
            required: true,
          },
        },
      ],
    },
    {
      key: 'sku-category',
      columns: 2,
      fields: [
        {
          key: 'code',
          kind: 'input',
          label: 'Mã SKU',
          inputProps: {
            'aria-label': 'Mã SKU',
            defaultValue: selectedProduct?.code,
            id: 'form-code',
            name: 'code',
          },
        },
        {
          key: 'category',
          kind: 'select',
          label: 'Danh mục',
          required: true,
          selectProps: {
            'aria-label': 'Danh mục',
            defaultValue: getInitialCategoryName(),
            id: 'form-category',
            name: 'category',
            required: true,
          },
          options: [
            { value: '', label: 'Chọn danh mục' },
            ...categories.map((category: Category) => ({
              value: String(category.name || '').trim(),
              label: formatCategoryName(category.name),
            })),
          ],
        },
      ],
    },
    {
      key: 'price-currency-sale',
      columns: 3,
      fields: [
        {
          key: 'origin_price',
          kind: 'input',
          label: 'Giá',
          required: true,
          inputProps: {
            'aria-label': 'Giá',
            id: 'form-price',
            name: 'origin_price',
            type: 'number',
            value: priceValue,
            required: true,
            onChange: (event) => setPriceValue(event.currentTarget.value),
          },
        },
        {
          key: 'currency',
          kind: 'select',
          label: 'Tiền tệ',
          selectProps: {
            'aria-label': 'Tiền tệ',
            id: 'form-currency',
            name: 'currency',
            value: currencyValue,
            onChange: (event) => setCurrencyValue(event.currentTarget.value),
          },
          options: [
            { value: 'VNĐ', label: 'VNĐ' },
            { value: 'USD', label: 'USD' },
          ],
        },
        {
          key: 'sales',
          kind: 'input',
          label: 'Sale (%)',
          inputProps: {
            'aria-label': 'Sale (%)',
            className: 'text-rose-500',
            id: 'form-sales',
            name: 'sales',
            type: 'number',
            value: saleValue,
            onChange: (event) => setSaleValue(event.currentTarget.value),
          },
        },
      ],
    },
    {
      key: 'discounted-price-preview',
      fields: [
        {
          key: 'discounted_price',
          kind: 'custom',
          label: 'Giá sau giảm',
          render: () => (
            <div className="rounded-md border border-brand-mint/20 bg-brand-mint/5 px-5 py-3.5">
              <p className="text-sm font-black text-brand-mint">
                {formatAdminPrice(liveDiscountedPrice, currencyValue)}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Tính từ giá niêm yết và % sale hiện tại của sản phẩm.
              </p>
            </div>
          ),
        },
      ],
    },
    {
      key: 'quantity-store-rate',
      columns: 3,
      fields: [
        {
          key: 'quantity',
          kind: 'input',
          label: 'Số lượng',
          inputProps: {
            'aria-label': 'Số lượng',
            defaultValue: selectedProduct?.quantity || 0,
            id: 'form-quantity',
            name: 'quantity',
            type: 'number',
          },
        },
        {
          key: 'store',
          kind: 'input',
          label: 'Cửa hàng',
          inputProps: {
            'aria-label': 'Cửa hàng',
            defaultValue: selectedProduct?.store || 1,
            id: 'form-store',
            name: 'store',
            type: 'number',
          },
        },
        {
          key: 'rate',
          kind: 'input',
          label: 'Rate',
          inputProps: {
            'aria-label': 'Rate',
            className: 'text-amber-500',
            defaultValue: selectedProduct?.rate || 5,
            id: 'form-rate',
            name: 'rate',
            step: '0.1',
            type: 'number',
          },
        },
      ],
    },
    {
      key: 'size-material-warranty',
      columns: 3,
      fields: [
        {
          key: 'size',
          kind: 'input',
          label: 'Kích thước',
          inputProps: {
            'aria-label': 'Kích thước',
            defaultValue: selectedProduct?.size || '',
            id: 'form-size',
            name: 'size',
          },
        },
        {
          key: 'material',
          kind: 'input',
          label: 'Chất liệu',
          inputProps: {
            'aria-label': 'Chất liệu',
            defaultValue: selectedProduct?.material || '',
            id: 'form-material',
            name: 'material',
          },
        },
        {
          key: 'warranty',
          kind: 'input',
          label: 'Bảo hành',
          inputProps: {
            'aria-label': 'Bảo hành',
            defaultValue: selectedProduct?.warranty || '',
            id: 'form-warranty',
            name: 'warranty',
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
            defaultValue: selectedProduct?.description || '',
            id: 'form-description',
            name: 'description',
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
        className="max-w-[70vw] p-0 overflow-hidden rounded-md border-none shadow-2xl"
      >
        <DialogTitle className="sr-only">
          {selectedProduct ? 'Cập nhật' : 'Thêm mới'} sản phẩm
        </DialogTitle>
        <div className="grid grid-cols-1 md:grid-cols-5 h-[85vh]">
          <RoomImageGallerySection
            fileInputRef={fileInputRef}
            isEditMode={Boolean(selectedProduct)}
            maxImages={MAX_IMAGES}
            previewAlt="Product preview"
            previews={previews}
            uploadAriaLabel="Upload file ảnh"
            onFileChange={handleFileChange}
            onRemoveImage={removeImage}
          />

          {/* Cột phải: Form */}
          <div className="md:col-span-3 bg-white p-10 overflow-y-auto">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase">
                  {selectedProduct ? 'Cập nhật' : 'Thêm mới'} sản phẩm
                </h2>
              </div>

              <AdminDynamicForm sections={productFormSections} />

              <button
                className="w-full bg-slate-900 py-4 text-white font-black shadow-xl hover:bg-slate-800 disabled:opacity-50 transition-all uppercase flex items-center justify-center gap-2"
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
  const hasLoadedCategoriesRef = useRef(false)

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

  const loadCategories = useCallback(async () => {
    if (hasLoadedCategoriesRef.current) return

    const [cData, cErr] = await categoryModel.getAllNoPaginate({
      display: 'all',
    })

    if (!cErr && cData) {
      setCategories(extractAdminItems<Category>(cData))
      hasLoadedCategoriesRef.current = true
    }
  }, [])

  // LẤY DATA (CHUẨN NESTJS PAGINATED RESULT)
  const loadData = useCallback(async () => {
    setLoading(true)

    const queryParams: any = {
      page,
      limit: PAGE_SIZE,
    }
    if (searchTerm) queryParams.search = searchTerm
    if (categoryFilter) queryParams.category = categoryFilter

    const [pData, pErr] = await productModel.getAll(queryParams)

    if (pErr) {
      setError(pErr.message || 'Không tải được sản phẩm')
      setProducts([])
      setTotalItems(0)
    } else if (pData) {
      const pagination = normalizeAdminPagination<Product>(pData, PAGE_SIZE)
      setProducts(pagination.items)
      setTotalItems(pagination.totalItems)
      setError('')
    }

    setLoading(false)
  }, [page, searchTerm, categoryFilter])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  useEffect(() => {
    loadData()
  }, [loadData])

  const confirmDelete = async () => {
    // Gọi API xóa thông qua public_id
    const targetId = productToDelete?.public_id || productToDelete?.id
    if (!targetId) return

    setIsDeleting(true)
    try {
      const publicIds = productToDelete.images
        ?.map((img) => img.public_id)
        .filter(Boolean) as string[]
      if (publicIds?.length > 0) await imageModel.deleteCloudinary(publicIds)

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
          className="px-6 py-3 bg-slate-900 text-white rounded-md font-black"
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
      <AdminPageHeader
        actionIcon={<Plus className="h-5 w-5 stroke-[3px]" />}
        actionLabel="THÊM MỚI"
        description="Quản lý danh mục, hình ảnh và trạng thái kho hàng."
        title="KHO SẢN PHẨM"
        onAction={() => {
          setSelectedProduct(null)
          setIsFormOpen(true)
        }}
      />

      <AdminSearchToolbar
        filters={[
          {
            id: 'filterCategory',
            ariaLabel: 'Lọc theo danh mục',
            value: categoryFilter,
            onChange: setCategoryFilter,
            allLabel: 'Tất cả danh mục',
            options: categories.map((c) => ({
              label: formatCategoryName(c.name),
              value: c.name,
            })),
          },
        ]}
        resultCount={totalItems}
        resultLabel="sản phẩm"
        searchAriaLabel="Tìm kiếm sản phẩm"
        searchPlaceholder="Tìm kiếm sản phẩm..."
        searchValue={searchInput}
        onSearchChange={setSearchInput}
      />

      <AdminTableSection
        containerClassName="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden min-h-[400px]"
        currentPage={page}
        totalPages={getAdminTotalPages(totalItems, PAGE_SIZE)}
        onPageChange={setPage}
      >
        {productsContent}
      </AdminTableSection>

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
          className="max-w-md p-10 rounded-md border-none"
        >
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
              <Trash2 className="h-8 w-8 text-rose-500" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">
              Xác nhận xóa?
            </h3>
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
                className="py-3 bg-rose-500 text-white rounded-md font-black shadow-lg shadow-rose-500/30 hover:bg-rose-600 disabled:opacity-50 transition-all uppercase text-xs"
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

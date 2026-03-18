'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { 
  Plus, Search, Edit, Trash2, Package, Image as ImageIcon, 
  FolderTree, Info, X, Camera, Loader2 
} from 'lucide-react'
import toast from 'react-hot-toast'

import { productModel } from '@/services/models/productModel'
import { categoryModel } from '@/services/models/categoryModel'
import { imageModel } from '@/services/models/imageModel'
import { Product, Category, ImageType } from '@/types'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent } from '@/components/Dialog'

const MAX_IMAGES = 10

// --- UTILS & STATIC CONFIG ---
const isProductNew = (product: any) => {
  if (product.is_new !== undefined) return product.is_new
  if (!product.createdAt) return false
  const diffDays = Math.ceil(Math.abs(Date.now() - new Date(product.createdAt).getTime()) / 86400000)
  return diffDays <= 30
}

// --- SUB-COMPONENTS ---
const ProductHeader = ({ onAddClick }: { onAddClick: () => void }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6">
    <div>
      <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Kho sản phẩm</h1>
      <p className="text-slate-500 font-medium">Quản lý danh mục, hình ảnh và trạng thái kho hàng.</p>
    </div>
    <button 
      onClick={onAddClick} 
      className="flex items-center gap-2 rounded-2xl bg-brand-mint px-6 py-4 text-sm font-black text-white shadow-xl shadow-brand-mint/30 hover:bg-brand-mint/90 transition-all"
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

const ProductSearch = ({ value, onChange, categories, selectedCategory, onCategoryChange }: ProductSearchProps) => (
  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-4">
    <div className="relative flex-1">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
      <label htmlFor="searchProduct" className="sr-only">Tìm kiếm sản phẩm</label>
      <input 
        id="searchProduct"
        type="text" 
        placeholder="Tìm kiếm sản phẩm..." 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 pl-12 pr-4 text-sm font-medium focus:border-brand-mint focus:outline-none transition-all" 
      />
    </div>
    <div className="sm:w-64 relative">
      <label htmlFor="filterCategory" className="sr-only">Lọc theo danh mục</label>
      <select
        id="filterCategory"
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 px-5 text-sm font-bold text-slate-700 focus:border-brand-mint focus:outline-none transition-all appearance-none cursor-pointer"
      >
        <option value="">Tất cả danh mục</option>
        {categories.map(c => (
          <option key={c.id} value={String(c.id)}>{c.name}</option>
        ))}
      </select>
      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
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

const ProductTable = ({ products, categories, loading, onEdit, onDelete }: ProductTableProps) => {
  const columns = useMemo(() => [
    {
      name: 'Sản phẩm',
      render: (product: Product) => {
        const imageUrl = product.images?.[0]?.image_url || product.image_url
        return (
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
              {imageUrl ? <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" /> : <Package className="h-6 w-6 text-slate-300" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-slate-900">{product.name}</p>
                {isProductNew(product) && <Badge type="success" className="text-[10px]">NEW</Badge>}
              </div>
              <p className="text-xs text-slate-500 font-medium uppercase">SKU: {product.code || 'N/A'}</p>
            </div>
          </div>
        )
      }
    },
    {
      name: 'Danh mục',
      render: (p: Product) => {
        let categoryDisplay = 'Chưa phân loại'
        if (p.category) {
          if (typeof p.category === 'object' && (p.category as any).name) {
            categoryDisplay = (p.category as any).name
          } else {
            const matchedCat = categories.find(c => String(c.id) === String(p.category))
            if (matchedCat) categoryDisplay = matchedCat.name
          }
        }
        return (
          <div className="flex items-center gap-1.5 font-semibold text-slate-600">
            <FolderTree className="h-3.5 w-3.5 text-slate-400" /> {categoryDisplay}
          </div>
        )
      }
    },
    {
      name: 'Giá niêm yết',
      render: (p: Product) => (
        <div className="space-y-0.5">
          <p className="font-bold text-slate-900">{Number(p.origin_price)?.toLocaleString('vi-VN')}{p.currency}</p>
          {p.sales > 0 && <Badge type="error" className="text-[10px]">-{p.sales}%</Badge>}
        </div>
      )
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
            <p className="text-[10px] text-slate-500 uppercase flex items-center gap-1"><ImageIcon className="h-3 w-3" />{p.material}</p>
          </div>
        )
      }
    },
    {
      name: '',
      className: 'text-right',
      render: (p: Product) => (
        <div className="flex items-center justify-end gap-2">
          <button aria-label="Sửa sản phẩm" onClick={() => onEdit(p)} className="p-2 text-slate-400 hover:text-brand-mint">
            <Edit className="h-4 w-4" />
          </button>
          <button aria-label="Xóa sản phẩm" onClick={() => onDelete(p)} className="p-2 text-slate-400 hover:text-rose-500">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ], [onEdit, onDelete, categories])

  return <Table columns={columns} data={products} isFirstLoading={loading} />
}

// --- MAIN DIALOGS ---
const ProductFormDialog = ({ isOpen, onOpenChange, selectedProduct, categories, onSuccess }: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [previews, setPreviews] = useState<any[]>([])
  const [deletedIds, setDeletedIds] = useState<{ id: number[], public: string[] }>({ id: [], public: [] })
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setPreviews(selectedProduct?.images?.map((img: any) => ({ url: img.image_url, id: img.id, public_id: img.public_id })) || [])
      setDeletedIds({ id: [], public: [] })
    }
  }, [isOpen, selectedProduct])

  useEffect(() => {
    return () => previews.forEach(p => p.url.startsWith('blob:') && URL.revokeObjectURL(p.url))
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
      toast.error(`Chỉ lấy ${availableSlots} ảnh đầu tiên do giới hạn ${MAX_IMAGES} ảnh.`)
    }

    setPreviews(prev => [...prev, ...filesToAdd.map(f => ({ url: URL.createObjectURL(f), file: f }))])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeImage = (index: number) => {
    const target = previews[index]
    if (target.id) {
      setDeletedIds(prev => ({
        id: [...prev.id, target.id as number],
        public: target.public_id ? [...prev.public, target.public_id] : prev.public
      }))
    }
    if (target.url.startsWith('blob:')) URL.revokeObjectURL(target.url)
    setPreviews(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)

    try {
      const inputCategoryName = String(formData.get('category_name') || '').trim()
      
      if (!inputCategoryName) {
        toast.error('Vui lòng nhập tên danh mục!')
        setIsSubmitting(false)
        return
      }

      if (deletedIds.public.length > 0) await imageModel.deleteCloudinary(deletedIds.public)
      if (deletedIds.id.length > 0) await Promise.all(deletedIds.id.map(id => imageModel.delete(id)))

      const productData = {
        name: String(formData.get('name') || ''), 
        code: String(formData.get('code') || ''), 
        description: String(formData.get('description') || ''),
        origin_price: Number(formData.get('price')) || 0, 
        quantity: Number(formData.get('quantity')) || 0,
        currency: String(formData.get('currency') || 'VNĐ'), 
        sales: Number(formData.get('sales')) || 0,
        warranty: String(formData.get('warranty') || ''), 
        size: String(formData.get('size') || ''),
        store: Number(formData.get('store')) || 1, 
        material: String(formData.get('material') || ''),
        rate: Number(formData.get('rate')) || 5, 
        category: inputCategoryName,
      }

      let productId = selectedProduct?.id
      if (selectedProduct) {
        const [, err] = await productModel.update(selectedProduct.id, productData)
        if (err) throw new Error(err.message || 'Cập nhật thất bại')
      } else {
        const [res, err] = await productModel.create(productData)
        if (err) throw new Error(err.message || 'Thêm mới thất bại')
        productId = res?.id || (res as any)?.data?.id
      }
      if (!productId) throw new Error('Không lấy được Product ID!')

      const existingCount = previews.filter(p => p.id).length
      const newFiles = previews.map(p => p.file).filter(Boolean) as File[]
      
      if (newFiles.length > 0) {
        const [uploadRes, uploadErr] = await imageModel.uploadCloudinary(newFiles, ImageType.PRODUCT)
        if (uploadErr) throw new Error('Upload Cloudinary thất bại: ' + uploadErr.message)
        
        if (uploadRes) {
          await Promise.all(uploadRes.map((img, idx) => imageModel.create({
            ref_id: Number(productId), image_url: img.url, public_id: img.public_id,
            order: existingCount + idx, type: ImageType.PRODUCT
          })))
        }
      }

      toast.success(selectedProduct ? 'Cập nhật thành công!' : 'Thêm mới thành công!')
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInitialCategoryName = () => {
    if (!selectedProduct?.category) return ''
    if (typeof selectedProduct.category === 'object') return (selectedProduct.category as any).name || ''
    const matched = categories.find((c: Category) => String(c.id) === String(selectedProduct.category))
    return matched ? matched.name : ''
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[70vw] p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-5 h-[85vh]">
          {/* Cột trái: Gallery */}
          <div className="md:col-span-2 bg-slate-50 border-r border-slate-200 p-8 overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">Gallery ({previews.length}/{MAX_IMAGES})</h3>
              <button 
                type="button" 
                aria-label="Tải ảnh lên"
                onClick={() => previews.length < MAX_IMAGES && fileInputRef.current?.click()} 
                className={`p-2 rounded-xl border border-slate-200 ${previews.length >= MAX_IMAGES ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white text-slate-600 hover:text-brand-mint'}`}
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {previews.map((p, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl bg-white border border-slate-200 overflow-hidden group">
                  <img src={p.url} alt="Preview" className="h-full w-full object-cover" />
                  <button 
                    type="button" 
                    aria-label="Xóa ảnh"
                    onClick={() => removeImage(idx)} 
                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-rose-500 transition-all"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {idx === 0 && <div className="absolute bottom-2 left-2 bg-brand-mint text-white text-[8px] font-black px-2 py-0.5 rounded-full">MAIN</div>}
                </div>
              ))}
              
              {previews.length < MAX_IMAGES && (
                <button 
                  type="button" 
                  aria-label="Thêm ảnh"
                  onClick={() => fileInputRef.current?.click()} 
                  className="aspect-square border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:bg-brand-mint/5 cursor-pointer"
                >
                  <Camera className="h-8 w-8 mb-2" />
                  <span className="text-[10px] font-bold uppercase">Thêm ảnh</span>
                </button>
              )}
            </div>
            
            <label htmlFor="uploadImages" className="sr-only">Upload file ảnh</label>
            <input 
              id="uploadImages" 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*" 
              multiple 
            />
          </div>

          {/* Cột phải: Form */}
          <div className="md:col-span-3 bg-white p-10 overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase">
                  {selectedProduct ? 'Cập nhật' : 'Thêm mới'} sản phẩm
                </h2>
                <button type="button" aria-label="Đóng form" onClick={() => onOpenChange(false)}>
                  <X className="h-6 w-6 text-slate-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="form-name" className="text-[10px] font-black text-slate-500 uppercase ml-1">Tên sản phẩm *</label>
                  <input 
                    id="form-name" 
                    name="name" 
                    defaultValue={selectedProduct?.name} 
                    required 
                    className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="form-code" className="text-[10px] font-black text-slate-500 uppercase ml-1">Mã SKU</label>
                    <input 
                      id="form-code" 
                      name="code" 
                      defaultValue={selectedProduct?.code} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all" 
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label htmlFor="form-category" className="text-[10px] font-black text-slate-500 uppercase ml-1">Danh mục *</label>
                    <input 
                      id="form-category"
                      list="category-list"
                      name="category_name" 
                      defaultValue={getInitialCategoryName()} 
                      placeholder="Nhập tên danh mục..."
                      required 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    />
                    <datalist id="category-list">
                      {categories.map((c: Category) => (
                        <option key={c.id} value={c.name} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="form-price" className="text-[10px] font-black text-slate-500 uppercase ml-1">Giá *</label>
                    <input 
                      id="form-price" 
                      name="price" 
                      type="number" 
                      defaultValue={selectedProduct?.origin_price} 
                      required 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-currency" className="text-[10px] font-black text-slate-500 uppercase ml-1">Tiền tệ</label>
                    <select 
                      id="form-currency" 
                      name="currency" 
                      defaultValue={selectedProduct?.currency || 'VNĐ'} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold appearance-none"
                    >
                      <option value="VNĐ">VNĐ</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-sales" className="text-[10px] font-black text-slate-500 uppercase ml-1">Sale (%)</label>
                    <input 
                      id="form-sales" 
                      name="sales" 
                      type="number" 
                      defaultValue={selectedProduct?.sales || 0} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold text-rose-500" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="form-quantity" className="text-[10px] font-black text-slate-500 uppercase ml-1">Số lượng</label>
                    <input 
                      id="form-quantity" 
                      name="quantity" 
                      type="number" 
                      defaultValue={selectedProduct?.quantity || 0} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-store" className="text-[10px] font-black text-slate-500 uppercase ml-1">Cửa hàng</label>
                    <input 
                      id="form-store" 
                      name="store" 
                      type="number" 
                      defaultValue={selectedProduct?.store || 1} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-rate" className="text-[10px] font-black text-slate-500 uppercase ml-1">Rate</label>
                    <input 
                      id="form-rate" 
                      name="rate" 
                      type="number" 
                      step="0.1" 
                      defaultValue={selectedProduct?.rate || 5} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold text-amber-500" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="form-size" className="text-[10px] font-black text-slate-500 uppercase ml-1">Kích thước</label>
                    <input 
                      id="form-size" 
                      name="size" 
                      defaultValue={selectedProduct?.size || ''} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-material" className="text-[10px] font-black text-slate-500 uppercase ml-1">Chất liệu</label>
                    <input 
                      id="form-material" 
                      name="material" 
                      defaultValue={selectedProduct?.material || ''} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-warranty" className="text-[10px] font-black text-slate-500 uppercase ml-1">Bảo hành</label>
                    <input 
                      id="form-warranty" 
                      name="warranty" 
                      defaultValue={selectedProduct?.warranty || ''} 
                      className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold" 
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="form-description" className="text-[10px] font-black text-slate-500 uppercase ml-1">Mô tả</label>
                  <textarea 
                    id="form-description" 
                    name="description" 
                    rows={3} 
                    defaultValue={selectedProduct?.description || ''} 
                    className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3.5 font-medium resize-none" 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting} 
                className="w-full rounded-2xl bg-slate-900 py-4 text-white font-black shadow-xl hover:bg-slate-800 disabled:opacity-50 transition-all uppercase flex items-center justify-center gap-2"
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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    const [[pData, pErr], [cData, cErr]] = await Promise.all([
      productModel.getAll({ limit: 100 }),
      categoryModel.getAll({ limit: 100 } as any)
    ])

    if (pErr) setError(pErr.message || 'Không tải được sản phẩm')
    else if (pData) setProducts(Array.isArray(pData) ? pData : (pData as any).items || (pData as any).data || [])

    if (!cErr && cData) setCategories(Array.isArray(cData) ? cData : (cData as any).items || [])
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const query = searchTerm.toLowerCase().trim()
      const matchSearch = !query || 
        p.name.toLowerCase().includes(query) || 
        p.code?.toLowerCase().includes(query)
        
      let pCategoryId = ''
      if (p.category) {
        if (typeof p.category === 'object') pCategoryId = String((p.category as any).id)
        else pCategoryId = String(p.category)
      }
      
      const matchCategory = !categoryFilter || pCategoryId === categoryFilter

      return matchSearch && matchCategory
    })
  }, [products, searchTerm, categoryFilter])

  const confirmDelete = async () => {
    if (!productToDelete?.id) return
    setIsDeleting(true)
    try {
      const publicIds = productToDelete.images?.map(img => img.public_id).filter(Boolean) as string[]
      if (publicIds?.length > 0) await imageModel.deleteCloudinary(publicIds)
      
      const [, err] = await productModel.delete(productToDelete.id)
      if (err) throw new Error(err.message || 'Xóa thất bại')
      
      toast.success('Đã xóa sản phẩm')
      setIsDeleteOpen(false)
      loadData()
    } catch (err: any) {
      toast.error(err.message || 'Xóa thất bại')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-8">
      <ProductHeader onAddClick={() => { setSelectedProduct(null); setIsFormOpen(true); }} />
      
      <ProductSearch 
        value={searchTerm} 
        onChange={setSearchTerm} 
        categories={categories}
        selectedCategory={categoryFilter}
        onCategoryChange={setCategoryFilter}
      />

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden min-h-[400px]">
        {error ? (
          <div className="p-20 text-center">
            <Info className="h-10 w-10 text-rose-500 mx-auto mb-4" />
            <h3 className="font-black text-slate-900 mb-4">{error}</h3>
            <button onClick={loadData} className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black">THỬ LẠI</button>
          </div>
        ) : (
          <ProductTable 
            products={filteredProducts} loading={loading} categories={categories}
            onEdit={(p: Product) => { setSelectedProduct(p); setIsFormOpen(true); }} 
            onDelete={(p: Product) => { setProductToDelete(p); setIsDeleteOpen(true); }} 
          />
        )}
      </div>

      <ProductFormDialog isOpen={isFormOpen} onOpenChange={setIsFormOpen} selectedProduct={selectedProduct} categories={categories} onSuccess={loadData} />
      
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-md p-10 rounded-3xl border-none">
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6"><Trash2 className="h-8 w-8 text-rose-500" /></div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Xác nhận xóa?</h3>
            <p className="text-slate-500 text-sm mb-8">Sản phẩm <span className="font-bold text-slate-900">{productToDelete?.name}</span> sẽ bị xóa vĩnh viễn.</p>
            <div className="grid grid-cols-2 gap-4">
              <button aria-label="Hủy xóa" onClick={() => setIsDeleteOpen(false)} className="py-3 font-bold text-slate-400 hover:text-slate-600 transition-all uppercase text-xs">Hủy</button>
              <button aria-label="Xác nhận xóa" onClick={confirmDelete} disabled={isDeleting} className="py-3 bg-rose-500 text-white rounded-xl font-black shadow-lg shadow-rose-500/30 hover:bg-rose-600 disabled:opacity-50 transition-all uppercase text-xs">Xóa ngay</button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
'use client'

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import Image from 'next/image'
import {
  ArrowDown,
  ArrowUp,
  Edit,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Megaphone,
  Plus,
  Trash2,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { ProductPickerDialog } from '@/components/Admin/ProductPickerDialog'
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { Table } from '@/components/Table'
import { heroModel } from '@/services/models/heroModel'
import { imageModel } from '@/services/models/imageModel'
import { productModel } from '@/services/models/productModel'
import {
  ADMIN_PAGE_SIZE,
  extractAdminItems,
  getAdminTotalPages,
} from '@/utils/admin-pagination'
import { formatPrice } from '@/utils/format-price'
import { Hero, HeroType, ImageType, Product } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const PAGE_SIZE = ADMIN_PAGE_SIZE

interface BannerFormState {
  product_id: string
  type: HeroType
  display: boolean
  image_url: string
}

const initialFormState: BannerFormState = {
  product_id: '',
  type: HeroType.CAROUSEL,
  display: true,
  image_url: '',
}

const getProductImage = (product?: Product | null) => {
  return (
    product?.images?.[0]?.image_url || product?.image_url || '/placeholder.jpg'
  )
}

const getBannerImage = (banner: Hero) => {
  return banner.image_url || getProductImage(banner.product)
}

const getProductLabel = (product: Product) => {
  const price = formatPrice(product.real_price || product.origin_price || 0)
  return `${product.name} - ${price}`
}

interface BannerFormDialogProps {
  defaultType: HeroType
  isOpen: boolean
  selectedBanner: Hero | null
  products: Product[]
  onOpenChange: (value: boolean) => void
  onSuccess: () => void
}

const BannerFormDialog = ({
  defaultType,
  isOpen,
  selectedBanner,
  products,
  onOpenChange,
  onSuccess,
}: BannerFormDialogProps) => {
  const [form, setForm] = useState<BannerFormState>(initialFormState)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    if (selectedBanner) {
      setForm({
        product_id:
          selectedBanner.product_id || selectedBanner.product?.id || '',
        type: selectedBanner.type,
        display: selectedBanner.display,
        image_url: selectedBanner.image_url || '',
      })
      setPreviewUrl(selectedBanner.image_url || '')
    } else {
      setForm({
        ...initialFormState,
        type: defaultType,
        product_id: products[0]?.id || '',
      })
      setPreviewUrl('')
    }

    setImageFile(null)
  }, [defaultType, isOpen, products, selectedBanner])

  useEffect(() => {
    if (!imageFile) return undefined

    const objectUrl = URL.createObjectURL(imageFile)
    setPreviewUrl(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === form.product_id),
    [form.product_id, products],
  )

  const handleChange = (
    field: keyof BannerFormState,
    value: string | boolean,
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn tệp ảnh')
      return
    }

    setImageFile(file)
  }

  const handleProductSelect = (product: Product) => {
    handleChange('product_id', product.id)
    setIsProductPickerOpen(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.product_id) {
      toast.error('Vui lòng chọn sản phẩm')
      return
    }

    setIsSubmitting(true)
    try {
      let imageUrl = form.image_url.trim()

      if (imageFile) {
        const [uploads, uploadError] = await imageModel.uploadCloudinary(
          [imageFile],
          ImageType.POST,
        )
        if (uploadError || !uploads?.[0]?.url) {
          throw new Error(uploadError?.message || 'Tải ảnh thất bại')
        }
        imageUrl = uploads[0].url
      }

      const payload = {
        product_id: form.product_id,
        type: form.type,
        display: form.display,
        image_url: imageUrl || null,
      }

      const [, requestError] = selectedBanner
        ? await heroModel.updateHero(selectedBanner.id, payload)
        : await heroModel.createHero(payload)

      if (requestError) {
        throw new Error(requestError.message || 'Không thể lưu banner')
      }

      toast.success(selectedBanner ? 'Đã cập nhật banner' : 'Đã tạo banner')
      onOpenChange(false)
      onSuccess()
    } catch (error: any) {
      toast.error(error.message || 'Không thể lưu banner')
    } finally {
      setIsSubmitting(false)
    }
  }

  const imagePreview =
    previewUrl || form.image_url || getProductImage(selectedProduct)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-hidden p-0">
        <div className="grid max-h-[88vh] grid-cols-1 overflow-hidden md:grid-cols-5">
          <div className="bg-slate-950 p-6 text-white md:col-span-2">
            <DialogTitle className="mb-5 text-xl font-black text-white">
              {selectedBanner ? 'Sửa banner' : 'Thêm banner'}
            </DialogTitle>

            <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-slate-800">
              <Image
                alt={selectedProduct?.name || 'Xem trước banner'}
                className="object-cover"
                src={optimizeCloudinaryUrl(imagePreview)}
                fill
              />
            </div>

            <p className="mt-4 text-sm text-slate-300">
              Nếu không chọn ảnh riêng, hệ thống sẽ dùng ảnh đầu tiên của sản
              phẩm đã chọn.
            </p>
          </div>

          <form
            className="space-y-5 overflow-y-auto bg-white p-6 md:col-span-3"
            onSubmit={handleSubmit}
          >
            <div>
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Sản phẩm
              </span>
              <button
                className="flex w-full items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-slate-800 transition hover:border-brand-mint hover:bg-white"
                type="button"
                onClick={() => setIsProductPickerOpen(true)}
              >
                <span className="line-clamp-1">
                  {selectedProduct
                    ? getProductLabel(selectedProduct)
                    : 'Chọn sản phẩm'}
                </span>
                <span className="shrink-0 text-xs font-black uppercase text-brand-mint">
                  Chọn
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <label className="block" htmlFor="banner-type">
                <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                  Vị trí hiển thị
                </span>
                <select
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                  id="banner-type"
                  value={form.type}
                  onChange={(event) =>
                    handleChange('type', event.target.value as HeroType)
                  }
                >
                  <option value={HeroType.CAROUSEL}>Carosel</option>
                  <option value={HeroType.AD}>Quảng cáo</option>
                </select>
              </label>
            </div>

            <label className="block" htmlFor="banner-image-url">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                URL ảnh riêng
              </span>
              <input
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                id="banner-image-url"
                placeholder="https://res.cloudinary.com/..."
                type="url"
                value={form.image_url}
                onChange={(event) =>
                  handleChange('image_url', event.target.value)
                }
              />
            </label>

            <label className="block" htmlFor="banner-image-upload">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Tải ảnh lên
              </span>
              <input
                accept="image/*"
                className="w-full rounded-md border border-dashed border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-bold file:text-white"
                id="banner-image-upload"
                type="file"
                onChange={handleFileChange}
              />
            </label>

            <label
              className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-4"
              htmlFor="banner-display"
            >
              <input
                checked={form.display}
                className="h-4 w-4 accent-brand-mint"
                id="banner-display"
                type="checkbox"
                onChange={(event) =>
                  handleChange('display', event.target.checked)
                }
              />
              <span className="text-sm font-bold text-slate-700">
                Hiển thị banner trên trang chủ
              </span>
            </label>

            <button
              className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 py-4 text-sm font-black uppercase text-white transition hover:bg-slate-800 disabled:opacity-50"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
              {selectedBanner ? 'Cập nhật banner' : 'Tạo banner'}
            </button>
          </form>
        </div>
      </DialogContent>
      <ProductPickerDialog
        isOpen={isProductPickerOpen}
        products={products}
        selectedProductIds={form.product_id ? [form.product_id] : []}
        title="Chọn sản phẩm cho banner"
        onOpenChange={setIsProductPickerOpen}
        onSelectProduct={handleProductSelect}
      />
    </Dialog>
  )
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Hero[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState<HeroType>(HeroType.CAROUSEL)
  const [page, setPage] = useState(1)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedBanner, setSelectedBanner] = useState<Hero | null>(null)
  const [bannerToDelete, setBannerToDelete] = useState<Hero | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isReordering, setIsReordering] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [activeTab, searchTerm])

  const loadProducts = useCallback(async () => {
    const [payload, error] = await productModel.getAll({
      page: 1,
      limit: 500,
    } as any)

    if (error) {
      toast.error(error.message || 'Không thể tải sản phẩm')
      return
    }

    setProducts(extractAdminItems<Product>(payload))
  }, [])

  const loadBanners = useCallback(async () => {
    setLoading(true)
    try {
      const [[carouselData, carouselError], [adData, adError]] =
        await Promise.all([
          heroModel.getAllNoPaginate({
            limit: 100,
            type: HeroType.CAROUSEL,
            display: 'all',
          } as any),
          heroModel.getAllNoPaginate({
            limit: 100,
            type: HeroType.AD,
            display: 'all',
          } as any),
        ])

      if (carouselError || adError) {
        throw new Error(
          carouselError?.message || adError?.message || 'Không thể tải banner',
        )
      }

      const merged = [
        ...extractAdminItems<Hero>(carouselData),
        ...extractAdminItems<Hero>(adData),
      ].sort((a, b) => {
        if (a.type !== b.type) return a.type.localeCompare(b.type)
        return Number(a.order || 0) - Number(b.order || 0)
      })

      setBanners(merged)
    } catch (error: any) {
      toast.error(error.message || 'Không thể tải banner')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
    loadBanners()
  }, [loadBanners, loadProducts])

  const filteredBanners = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    return banners.filter((banner) => {
      const matchesType = banner.type === activeTab
      const productName = banner.product?.name || ''
      const matchesSearch = normalizedSearch
        ? productName.toLowerCase().includes(normalizedSearch)
        : true

      return matchesType && matchesSearch
    })
  }, [activeTab, banners, searchTerm])

  const totalPages = getAdminTotalPages(filteredBanners.length, PAGE_SIZE)
  const paginatedBanners = filteredBanners.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )

  const openCreateDialog = () => {
    setSelectedBanner(null)
    setIsFormOpen(true)
  }

  const openEditDialog = (banner: Hero) => {
    setSelectedBanner(banner)
    setIsFormOpen(true)
  }

  const handleToggleDisplay = useCallback(
    async (banner: Hero) => {
      const [, error] = await heroModel.updateHero(banner.id, {
        display: !banner.display,
      })

      if (error) {
        toast.error(error.message || 'Không thể cập nhật banner')
        return
      }

      toast.success(banner.display ? 'Đã ẩn banner' : 'Đã hiển thị banner')
      await loadBanners()
      await revalidateHomepage()
    },
    [loadBanners],
  )

  const revalidateHomepage = async () => {
    try {
      await fetch('/api/revalidate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paths: ['/'] }),
      })
    } catch (_error) {
      toast.error('Cấu hình đã được cập nhật nhưng không render lại được trang chủ')
    }
  }

  const confirmDelete = async () => {
    if (!bannerToDelete) return

    setIsDeleting(true)
    try {
      const [, error] = await heroModel.delete(bannerToDelete.id)
      if (error) throw new Error(error.message || 'Không thể xóa banner')

      toast.success('Đã xóa banner')
      setBannerToDelete(null)
      await loadBanners()
      await revalidateHomepage()
    } catch (error: any) {
      toast.error(error.message || 'Không thể xóa banner')
    } finally {
      setIsDeleting(false)
    }
  }

  const moveCarouselBanner = async (bannerId: string, direction: -1 | 1) => {
    const carouselBanners = banners
      .filter((banner) => banner.type === HeroType.CAROUSEL)
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
    const currentIndex = carouselBanners.findIndex(
      (banner) => banner.id === bannerId,
    )
    const nextIndex = currentIndex + direction
    if (
      currentIndex < 0 ||
      nextIndex < 0 ||
      nextIndex >= carouselBanners.length
    ) {
      return
    }

    const nextCarouselBanners = [...carouselBanners]
    const [movedBanner] = nextCarouselBanners.splice(currentIndex, 1)
    nextCarouselBanners.splice(nextIndex, 0, movedBanner)

    const nextBanners = [
      ...banners.filter((banner) => banner.type !== HeroType.CAROUSEL),
      ...nextCarouselBanners.map((banner, index) => ({
        ...banner,
        order: index + 1,
      })),
    ].sort((a, b) => {
      if (a.type !== b.type) return a.type.localeCompare(b.type)
      return Number(a.order || 0) - Number(b.order || 0)
    })

    setBanners(nextBanners)
    setIsReordering(true)

    const [, error] = await heroModel.reorder(
      HeroType.CAROUSEL,
      nextCarouselBanners.map((banner) => banner.id),
    )

    setIsReordering(false)

    if (error) {
      toast.error(error.message || 'Không thể cập nhật vị trí carousel')
      loadBanners()
      return
    }

    toast.success('Đã cập nhật vị trí carousel')
    await revalidateHomepage()
  }

  const columns = useMemo(
    () => [
      {
        name: 'Banner',
        render: (banner: Hero) => (
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-28 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
              <Image
                alt={banner.product?.name || 'Banner'}
                className="object-cover"
                src={optimizeCloudinaryUrl(getBannerImage(banner))}
                fill
              />
            </div>
            <div>
              <p className="font-black text-slate-900">
                {banner.product?.name || 'Sản phẩm không còn tồn tại'}
              </p>
              <p className="text-xs font-semibold uppercase text-slate-400">
                #{banner.order}
              </p>
            </div>
          </div>
        ),
      },
      {
        name: 'Vị trí',
        render: (banner: Hero) => (
          <Badge type={banner.type === HeroType.AD ? 'warning' : 'success'}>
            {banner.type === HeroType.AD ? 'Quảng cáo' : 'Carosel'}
          </Badge>
        ),
      },
      {
        name: 'Nguồn ảnh',
        render: (banner: Hero) => (
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <ImageIcon className="h-4 w-4 text-slate-400" />
            {banner.image_url ? 'Ảnh đã lưu' : 'Ảnh sản phẩm'}
          </div>
        ),
      },
      {
        name: 'Trạng thái',
        render: (banner: Hero) => (
          <Badge type={banner.display ? 'success' : 'warning'}>
            {banner.display ? 'Đang hiển thị' : 'Đang ẩn'}
          </Badge>
        ),
      },
      {
        name: '',
        className: 'text-right',
        render: (banner: Hero) => (
          <div className="flex items-center justify-end gap-2">
            <button
              aria-label="Bật/tắt hiển thị banner"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-mint"
              onClick={() => handleToggleDisplay(banner)}
            >
              {banner.display ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
            <button
              aria-label="Sửa banner"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-mint"
              onClick={() => openEditDialog(banner)}
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              aria-label="Xóa banner"
              className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
              onClick={() => setBannerToDelete(banner)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [handleToggleDisplay],
  )

  return (
    <div className="space-y-8">
      <AdminPageHeader
        actionIcon={<Plus className="h-5 w-5" />}
        actionLabel="Thêm banner"
        description="Quản lý băng chuyền trang chủ và banner quảng cáo."
        title="Quản lý banner"
        onAction={openCreateDialog}
      />

      <div className="rounded-md border border-slate-200 bg-white p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Carosel', value: HeroType.CAROUSEL },
            { label: 'Quảng cáo', value: HeroType.AD },
          ].map((tab) => (
            <button
              key={tab.value}
              className={`rounded-md px-4 py-3 text-sm font-black uppercase transition ${
                activeTab === tab.value
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
              type="button"
              onClick={() => setActiveTab(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AdminSearchToolbar
        resultCount={filteredBanners.length}
        resultLabel={
          activeTab === HeroType.CAROUSEL ? 'mục carousel' : 'quảng cáo'
        }
        searchPlaceholder="Tìm theo tên sản phẩm..."
        searchValue={searchInput}
        onSearchChange={setSearchInput}
      />

      {activeTab === HeroType.CAROUSEL && (
        <div className="rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-sm font-black uppercase text-slate-900">
                Vị trí carousel
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Kéo sản phẩm lên hoặc xuống để đổi thứ tự carousel trang chủ.
              </p>
            </div>
            {isReordering && (
              <div className="flex items-center gap-2 text-xs font-bold text-brand-mint">
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang lưu thứ tự
              </div>
            )}
          </div>

          {loading && (
            <div className="p-8 text-sm font-semibold text-slate-500">
              Đang tải carousel...
            </div>
          )}

          {!loading && filteredBanners.length > 0 && (
            <div className="divide-y divide-slate-100">
              {filteredBanners.map((banner, index) => (
                <div
                  key={banner.id}
                  className="grid grid-cols-[auto_72px_1fr_auto] items-center gap-4 bg-white px-5 py-4 transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-xs font-black text-white">
                      {banner.order}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        aria-label="Đưa carousel lên"
                        className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:opacity-40"
                        disabled={index === 0 || isReordering}
                        type="button"
                        onClick={() => moveCarouselBanner(banner.id, -1)}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        aria-label="Đưa carousel xuống"
                        className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:opacity-40"
                        disabled={
                          index === filteredBanners.length - 1 || isReordering
                        }
                        type="button"
                        onClick={() => moveCarouselBanner(banner.id, 1)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="relative h-14 w-20 overflow-hidden rounded-md bg-slate-100">
                    <Image
                      alt={banner.product?.name || 'Banner băng chuyền'}
                      className="object-cover"
                      src={optimizeCloudinaryUrl(getBannerImage(banner))}
                      fill
                    />
                  </div>

                  <div>
                    <p className="font-black text-slate-900">
                      {banner.product?.name || 'Sản phẩm không còn tồn tại'}
                    </p>
                    <p className="text-xs font-semibold text-slate-400">
                      {banner.image_url ? 'Ảnh đã lưu' : 'Ảnh sản phẩm'}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      aria-label="Bật/tắt hiển thị carousel"
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-mint"
                      type="button"
                      onClick={() => handleToggleDisplay(banner)}
                    >
                      {banner.display ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      aria-label="Sửa carousel"
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-mint"
                      type="button"
                      onClick={() => openEditDialog(banner)}
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      aria-label="Xóa carousel"
                      className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                      type="button"
                      onClick={() => setBannerToDelete(banner)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && filteredBanners.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <Megaphone className="mb-4 h-12 w-12 text-slate-200" />
              <h3 className="text-lg font-black text-slate-900">
                Chưa có banner carousel
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-500">
                Thêm một banner carousel để hiển thị trên trang chủ.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === HeroType.AD && (
        <AdminTableSection
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        >
          {loading || paginatedBanners.length > 0 ? (
            <Table
              columns={columns}
              data={paginatedBanners}
              isFirstLoading={loading}
            />
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <Megaphone className="mb-4 h-12 w-12 text-slate-200" />
              <h3 className="text-lg font-black text-slate-900">
                Chưa có quảng cáo
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-500">
                Tạo quảng cáo để giới thiệu sản phẩm trên trang chủ.
              </p>
            </div>
          )}
        </AdminTableSection>
      )}

      <BannerFormDialog
        defaultType={activeTab}
        isOpen={isFormOpen}
        products={products}
        selectedBanner={selectedBanner}
        onOpenChange={setIsFormOpen}
        onSuccess={async () => {
          await loadBanners()
          await revalidateHomepage()
        }}
      />

      <Dialog
        open={Boolean(bannerToDelete)}
        onOpenChange={(open) => {
          if (!open) setBannerToDelete(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogTitle>Xóa banner</DialogTitle>
          <p className="mt-2 text-sm text-slate-600">
            Thao tác này chỉ xóa banner, không xóa sản phẩm hoặc ảnh đã tải lên
            Cloudinary.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600"
              disabled={isDeleting}
              onClick={() => setBannerToDelete(null)}
            >
              Hủy
            </button>
            <button
              className="flex items-center gap-2 rounded-md bg-rose-500 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
              disabled={isDeleting}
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

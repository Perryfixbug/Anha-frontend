'use client'

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { BookOpen, Edit, FileText, Loader2, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import {
  getAdminProductImage,
  ProductPickerDialog,
} from '@/components/Admin/ProductPickerDialog'
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import { ArticleEditor } from '@/components/ArticleEditor'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { Table } from '@/components/Table'
import { articleModel } from '@/services/models/articleModel'
import { imageModel } from '@/services/models/imageModel'
import { productModel } from '@/services/models/productModel'
import {
  Article,
  ArticleStatus,
  ArticleType,
  ImageType,
  Product,
} from '@/types'
import {
  ADMIN_PAGE_SIZE,
  getAdminTotalPages,
  normalizeAdminPagination,
} from '@/utils/admin-pagination'
import { toSlug } from '@/utils/slugify'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const PAGE_SIZE = ADMIN_PAGE_SIZE

type ArticleFormState = {
  title: string
  slug: string
  excerpt: string
  content: string
  cover_image: string
  type: ArticleType
  status: ArticleStatus
  tags: string
  product_ids: string[]
}

const initialFormState: ArticleFormState = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  cover_image: '',
  type: ArticleType.INSPIRATION,
  status: ArticleStatus.DRAFT,
  tags: '',
  product_ids: [],
}

const inlineProductPattern = /^\[product:(.+?)\]$/

const getInlineProductIds = (content: string, products: Product[]) => {
  const productByRef = new Map(
    products.flatMap((product) => [
      [product.id, product.id],
      [product.public_id, product.id],
    ]),
  )

  return content
    .split(/\n{2,}/)
    .map((block) => block.trim().match(inlineProductPattern)?.[1]?.trim())
    .filter((ref): ref is string => Boolean(ref))
    .map((ref) => productByRef.get(ref))
    .filter((id): id is string => Boolean(id))
}

const formatDate = (value?: string | null) => {
  if (!value) return 'Chưa xuất bản'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

const ArticleContentDialog = ({
  isOpen,
  form,
  imagePreview,
  products,
  onOpenChange,
  onContentChange,
}: {
  isOpen: boolean
  form: ArticleFormState
  imagePreview: string
  products: Product[]
  onOpenChange: (value: boolean) => void
  onContentChange: (value: string, productIds: string[]) => void
}) => {
  const [draftContent, setDraftContent] = useState(form.content)

  useEffect(() => {
    if (!isOpen) return

    setDraftContent(form.content)
  }, [form.content, isOpen])

  const handleSaveContent = () => {
    onContentChange(draftContent, getInlineProductIds(draftContent, products))
    onOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl overflow-hidden p-0">
        <div className="flex max-h-[90vh] flex-col bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <DialogTitle className="text-xl font-black text-slate-950">
              Nội dung bài viết
            </DialogTitle>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              Phần tiêu đề, mô tả và ảnh bìa chỉ xem trước. Nội dung bên dưới có
              thể chỉnh sửa như tài liệu.
            </p>
          </div>

          <div className="overflow-y-auto">
            <div className="mx-auto max-w-4xl px-6 py-8">
              {imagePreview && (
                <div className="mb-8 overflow-hidden rounded-md">
                  <img
                    alt={form.title || 'Ảnh bìa bài viết'}
                    className="aspect-[16/9] w-full object-cover"
                    src={optimizeCloudinaryUrl(imagePreview)}
                  />
                </div>
              )}

              <div className="mb-8">
                <p className="text-xs font-black uppercase tracking-wide text-brand-mint">
                  {form.type === ArticleType.TIP
                    ? 'Tip & Trick'
                    : 'Inspiration'}
                </p>
                <h1 className="mt-3 font-serif text-4xl leading-tight text-brand-dark md:text-5xl">
                  {form.title || 'Chưa có tiêu đề'}
                </h1>
                {form.excerpt && (
                  <p className="mt-5 text-lg font-medium leading-8 text-slate-500">
                    {form.excerpt}
                  </p>
                )}
              </div>

              <ArticleEditor
                products={products}
                value={draftContent}
                onChange={setDraftContent}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <button
              className="rounded-md border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              type="button"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </button>
            <button
              className="rounded-md bg-slate-900 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
              type="button"
              onClick={handleSaveContent}
            >
              Lưu thay đổi
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const ArticleFormDialog = ({
  isOpen,
  selectedArticle,
  onOpenChange,
  onSuccess,
  products,
}: {
  isOpen: boolean
  selectedArticle: Article | null
  products: Product[]
  onOpenChange: (value: boolean) => void
  onSuccess: () => void
}) => {
  const [form, setForm] = useState<ArticleFormState>(initialFormState)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isContentEditorOpen, setIsContentEditorOpen] = useState(false)
  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    if (selectedArticle) {
      setForm({
        title: selectedArticle.title || '',
        slug: selectedArticle.slug || '',
        excerpt: selectedArticle.excerpt || '',
        content: selectedArticle.content || '',
        cover_image: selectedArticle.cover_image || '',
        type: selectedArticle.type,
        status: selectedArticle.status,
        tags: selectedArticle.tags?.join(', ') || '',
        product_ids:
          selectedArticle.products?.map((product) => product.id) || [],
      })
      setPreviewUrl(selectedArticle.cover_image || '')
    } else {
      setForm(initialFormState)
      setPreviewUrl('')
    }

    setCoverFile(null)
  }, [isOpen, selectedArticle])

  useEffect(() => {
    if (!coverFile) return undefined

    const objectUrl = URL.createObjectURL(coverFile)
    setPreviewUrl(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [coverFile])

  const handleChange = (field: keyof ArticleFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleProductToggle = (productId: string) => {
    setForm((prev) => ({
      ...prev,
      product_ids: prev.product_ids.includes(productId)
        ? prev.product_ids.filter((id) => id !== productId)
        : [...prev.product_ids, productId],
    }))
  }

  const handleProductSelect = (product: Product) => {
    handleProductToggle(product.id)
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn tệp ảnh')
      return
    }

    setCoverFile(file)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Vui lòng nhập tiêu đề và nội dung')
      return
    }

    setIsSubmitting(true)

    try {
      let coverImage = form.cover_image.trim()

      if (coverFile) {
        const [uploads, uploadError] = await imageModel.uploadCloudinary(
          [coverFile],
          ImageType.POST,
        )
        if (uploadError || !uploads?.[0]?.url) {
          throw new Error(uploadError?.message || 'Tải ảnh thất bại')
        }
        coverImage = uploads[0].url
      }

      const payload = {
        title: form.title.trim(),
        slug: toSlug(form.title),
        excerpt: form.excerpt.trim() || null,
        content: form.content.trim(),
        cover_image: coverImage || null,
        type: form.type,
        status: form.status,
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        product_ids: form.product_ids,
      }

      const [, error] = selectedArticle
        ? await articleModel.update(payload as any, selectedArticle.id)
        : await articleModel.create(payload as any)

      if (error) {
        throw new Error(error.message || 'Không thể lưu bài viết')
      }

      toast.success(
        selectedArticle ? 'Đã cập nhật bài viết' : 'Đã tạo bài viết',
      )
      onOpenChange(false)
      onSuccess()
    } catch (error: any) {
      toast.error(error.message || 'Không thể lưu bài viết')
    } finally {
      setIsSubmitting(false)
    }
  }

  const imagePreview = previewUrl || form.cover_image
  const selectedProducts = products.filter((product) =>
    form.product_ids.includes(product.id),
  )

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl overflow-hidden p-0">
          <div className="grid h-[88vh] grid-cols-1 overflow-hidden md:grid-cols-5">
            <div className="bg-slate-950 p-6 text-white md:col-span-2">
              <DialogTitle className="mb-5 text-xl font-black text-white">
                {selectedArticle ? 'Sửa bài viết' : 'Thêm bài viết'}
              </DialogTitle>

              <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-md bg-slate-800">
                {imagePreview ? (
                  <img
                    alt={form.title || 'Ảnh bìa bài viết'}
                    className="h-full w-full object-cover"
                    src={optimizeCloudinaryUrl(imagePreview)}
                  />
                ) : (
                  <FileText className="h-16 w-16 text-slate-600" />
                )}
              </div>

              <p className="mt-4 text-sm text-slate-300">
                Dùng ảnh bìa rõ sản phẩm hoặc không gian thật để bài viết lên
                trang chủ nhìn tự nhiên hơn.
              </p>
            </div>

            <form
              className="flex min-h-0 flex-col bg-white md:col-span-3"
              onSubmit={handleSubmit}
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
                <span className="text-sm font-black uppercase tracking-wide text-slate-500">
                  Thông tin bài viết
                </span>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <label className="block" htmlFor="article-type">
                    <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                      Nhóm bài
                    </span>
                    <select
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                      id="article-type"
                      value={form.type}
                      onChange={(event) =>
                        handleChange('type', event.target.value)
                      }
                    >
                      <option value={ArticleType.INSPIRATION}>
                        Inspiration
                      </option>
                      <option value={ArticleType.TIP}>Tip & Trick</option>
                    </select>
                  </label>

                  <label className="block" htmlFor="article-status">
                    <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                      Trạng thái
                    </span>
                    <select
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                      id="article-status"
                      value={form.status}
                      onChange={(event) =>
                        handleChange('status', event.target.value)
                      }
                    >
                      <option value={ArticleStatus.DRAFT}>Nháp</option>
                      <option value={ArticleStatus.PUBLISHED}>Xuất bản</option>
                    </select>
                  </label>
                </div>

                <label className="block" htmlFor="article-title">
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Tiêu đề
                  </span>
                  <input
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                    id="article-title"
                    value={form.title}
                    onChange={(event) =>
                      handleChange('title', event.target.value)
                    }
                  />
                </label>

                <label className="block" htmlFor="article-slug">
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Slug
                  </span>
                  <input
                    className="w-full rounded-md border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-500 outline-none"
                    id="article-slug"
                    value={toSlug(form.title)}
                    readOnly
                  />
                </label>

                <label className="block" htmlFor="article-excerpt">
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Mô tả ngắn
                  </span>
                  <textarea
                    className="min-h-20 w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                    id="article-excerpt"
                    value={form.excerpt}
                    onChange={(event) =>
                      handleChange('excerpt', event.target.value)
                    }
                  />
                </label>

                <div>
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Nội dung
                  </span>
                  <button
                    className="flex w-full items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-4 py-4 text-left text-sm font-bold text-slate-700 transition hover:border-brand-mint hover:bg-white"
                    type="button"
                    onClick={() => setIsContentEditorOpen(true)}
                  >
                    <span className="flex items-center gap-3">
                      <BookOpen className="h-5 w-5 text-brand-mint" />
                      Nội dung bài viết
                    </span>
                    <Edit className="h-5 w-5 text-slate-400" />
                  </button>
                  <span className="mt-2 block text-xs font-semibold text-slate-400">
                    Mở cửa sổ soạn thảo để chỉnh nội dung, paste ảnh và chèn sản
                    phẩm.
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <label className="block" htmlFor="article-cover-url">
                    <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                      URL ảnh bìa
                    </span>
                    <input
                      className="h-14 w-full rounded-md border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                      id="article-cover-url"
                      type="url"
                      value={form.cover_image}
                      onChange={(event) =>
                        handleChange('cover_image', event.target.value)
                      }
                    />
                  </label>

                  <label className="block" htmlFor="article-cover-upload">
                    <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                      Tải ảnh lên
                    </span>
                    <input
                      accept="image/*"
                      className="h-14 w-full rounded-md border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 file:mr-4 file:h-10 file:rounded-md file:border-0 file:bg-slate-900 file:px-4 file:text-sm file:font-bold file:text-white"
                      id="article-cover-upload"
                      type="file"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>

                <label className="block" htmlFor="article-tags">
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Tags
                  </span>
                  <input
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                    id="article-tags"
                    placeholder="sofa, phòng khách, tối giản"
                    value={form.tags}
                    onChange={(event) =>
                      handleChange('tags', event.target.value)
                    }
                  />
                </label>

                <div>
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Sản phẩm liên quan
                  </span>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <button
                      className="flex w-full items-center justify-center rounded-md bg-white px-4 py-3 text-sm font-black text-slate-700 transition hover:text-brand-mint"
                      type="button"
                      onClick={() => setIsProductPickerOpen(true)}
                    >
                      Chọn sản phẩm
                    </button>

                    {selectedProducts.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        {selectedProducts.map((product) => {
                          const imageUrl = getAdminProductImage(product)

                          return (
                            <div
                              key={product.id}
                              className="flex items-center gap-3 rounded-md bg-white px-3 py-2"
                            >
                              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-slate-100">
                                {imageUrl && (
                                  <img
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                    src={optimizeCloudinaryUrl(imageUrl)}
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-1 text-sm font-black text-slate-800">
                                  {product.name}
                                </p>
                                <p className="text-xs font-semibold text-slate-400">
                                  {product.code || product.public_id}
                                </p>
                              </div>
                              <button
                                className="rounded-md px-2 py-1 text-xs font-black text-rose-500 hover:bg-rose-50"
                                type="button"
                                onClick={() => handleProductToggle(product.id)}
                              >
                                Xóa
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm font-medium text-slate-500">
                        Chưa có sản phẩm liên quan.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 bg-white p-4">
                <button
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 py-4 text-sm font-black uppercase text-white transition hover:bg-slate-800 disabled:opacity-50"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
                  {selectedArticle ? 'Cập nhật bài viết' : 'Tạo bài viết'}
                </button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
      <ArticleContentDialog
        form={form}
        imagePreview={imagePreview}
        isOpen={isContentEditorOpen}
        products={products}
        onContentChange={(value, productIds) =>
          setForm((prev) => ({
            ...prev,
            content: value,
            product_ids: Array.from(
              new Set([...prev.product_ids, ...productIds]),
            ),
          }))
        }
        onOpenChange={setIsContentEditorOpen}
      />
      <ProductPickerDialog
        isOpen={isProductPickerOpen}
        products={products}
        selectedProductIds={form.product_ids}
        title="Chọn sản phẩm liên quan"
        onOpenChange={setIsProductPickerOpen}
        onSelectProduct={handleProductSelect}
      />
    </>
  )
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, typeFilter, statusFilter])

  const loadArticles = useCallback(async () => {
    setLoading(true)

    const [payload, error] = await articleModel.getAll({
      page,
      limit: PAGE_SIZE,
      search: searchTerm || undefined,
      type: typeFilter || undefined,
      status: statusFilter || undefined,
    } as any)

    if (error) {
      toast.error(error.message || 'Không thể tải bài viết')
      setArticles([])
      setTotalItems(0)
    } else if (payload) {
      const pagination = normalizeAdminPagination<Article>(payload, PAGE_SIZE)
      setArticles(pagination.items)
      setTotalItems(pagination.totalItems)
    }

    setLoading(false)
  }, [page, searchTerm, statusFilter, typeFilter])

  const loadProducts = useCallback(async () => {
    const [payload, error] = await productModel.getAll({
      page: 1,
      limit: 500,
    } as any)

    if (error) return

    const items = Array.isArray(payload)
      ? payload
      : (payload as any)?.items ?? (payload as any)?.data ?? []
    setProducts(items as Product[])
  }, [])

  useEffect(() => {
    loadArticles()
  }, [loadArticles])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const confirmDelete = async () => {
    if (!articleToDelete) return

    setIsDeleting(true)
    try {
      const [, error] = await articleModel.delete(articleToDelete.id)
      if (error) throw new Error(error.message || 'Không thể xóa bài viết')

      toast.success('Đã xóa bài viết')
      setArticleToDelete(null)
      loadArticles()
    } catch (error: any) {
      toast.error(error.message || 'Không thể xóa bài viết')
    } finally {
      setIsDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        name: 'Bài viết',
        render: (article: Article) => (
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-20 items-center justify-center overflow-hidden rounded-md bg-slate-100">
              {article.cover_image ? (
                <img
                  alt={article.title}
                  className="h-full w-full object-cover"
                  src={optimizeCloudinaryUrl(article.cover_image)}
                />
              ) : (
                <FileText className="h-6 w-6 text-slate-300" />
              )}
            </div>
            <div>
              <p className="font-black text-slate-900">{article.title}</p>
              <p className="text-xs font-semibold text-slate-400">
                {article.slug}
              </p>
            </div>
          </div>
        ),
      },
      {
        name: 'Nhóm',
        render: (article: Article) => (
          <Badge
            type={article.type === ArticleType.TIP ? 'warning' : 'success'}
          >
            {article.type === ArticleType.TIP ? 'Tip & Trick' : 'Inspiration'}
          </Badge>
        ),
      },
      {
        name: 'Trạng thái',
        render: (article: Article) => (
          <Badge
            type={
              article.status === ArticleStatus.PUBLISHED ? 'success' : 'warning'
            }
          >
            {article.status === ArticleStatus.PUBLISHED ? 'Xuất bản' : 'Nháp'}
          </Badge>
        ),
      },
      {
        name: 'Ngày đăng',
        render: (article: Article) => (
          <span className="text-sm font-semibold text-slate-600">
            {formatDate(article.published_at)}
          </span>
        ),
      },
      {
        name: '',
        className: 'text-right',
        render: (article: Article) => (
          <div className="flex items-center justify-end gap-2">
            <button
              aria-label="Sửa bài viết"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-mint"
              onClick={() => {
                setSelectedArticle(article)
                setIsFormOpen(true)
              }}
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              aria-label="Xóa bài viết"
              className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
              onClick={() => setArticleToDelete(article)}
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
        actionLabel="Thêm bài viết"
        description="Tạo nội dung cho Inspiration và Tip & Trick trên website."
        title="Quản lý bài viết"
        onAction={() => {
          setSelectedArticle(null)
          setIsFormOpen(true)
        }}
      />

      <AdminSearchToolbar
        filters={[
          {
            id: 'article-type',
            ariaLabel: 'Lọc nhóm bài',
            value: typeFilter,
            onChange: setTypeFilter,
            allLabel: 'Tất cả nhóm',
            options: [
              { label: 'Inspiration', value: ArticleType.INSPIRATION },
              { label: 'Tip & Trick', value: ArticleType.TIP },
            ],
          },
          {
            id: 'article-status',
            ariaLabel: 'Lọc trạng thái',
            value: statusFilter,
            onChange: setStatusFilter,
            allLabel: 'Tất cả trạng thái',
            options: [
              { label: 'Nháp', value: ArticleStatus.DRAFT },
              { label: 'Xuất bản', value: ArticleStatus.PUBLISHED },
            ],
          },
        ]}
        resultCount={totalItems}
        resultLabel="bài viết"
        searchPlaceholder="Tìm bài viết..."
        searchValue={searchInput}
        onSearchChange={setSearchInput}
      />

      <AdminTableSection
        currentPage={page}
        totalPages={getAdminTotalPages(totalItems, PAGE_SIZE)}
        onPageChange={setPage}
      >
        {loading || articles.length > 0 ? (
          <Table columns={columns} data={articles} isFirstLoading={loading} />
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <FileText className="mb-4 h-12 w-12 text-slate-200" />
            <h3 className="text-lg font-black text-slate-900">
              Chưa có bài viết
            </h3>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Tạo bài đầu tiên để hiển thị ở Inspiration hoặc Tip & Trick.
            </p>
          </div>
        )}
      </AdminTableSection>

      <ArticleFormDialog
        isOpen={isFormOpen}
        products={products}
        selectedArticle={selectedArticle}
        onOpenChange={setIsFormOpen}
        onSuccess={loadArticles}
      />

      <Dialog
        open={Boolean(articleToDelete)}
        onOpenChange={(open) => {
          if (!open) setArticleToDelete(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogTitle>Xóa bài viết</DialogTitle>
          <p className="mt-2 text-sm text-slate-600">
            Bài viết sẽ bị xóa khỏi Inspiration/Tip & Trick nếu đang được xuất
            bản.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600"
              disabled={isDeleting}
              onClick={() => setArticleToDelete(null)}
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

'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Edit,
  Eye,
  EyeOff,
  LayoutTemplate,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { categoryModel } from '@/services/models/categoryModel'
import { homeLayoutModel } from '@/services/models/homeLayoutModel'
import { productModel } from '@/services/models/productModel'
import {
  Category,
  HomeLayoutConfig,
  HomeLayoutSection,
  HomeProductGroup,
  Product,
} from '@/types'
import { extractAdminItems } from '@/utils/admin-pagination'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'
import {
  formatNumberInput,
  parseNumberInput,
} from '@/utils/admin-numeric-input'

const DEFAULT_CONFIG: Pick<
  HomeLayoutConfig,
  | 'product_categories'
  | 'product_groups'
  | 'product_ids'
  | 'product_items'
  | 'product_room_type'
  | 'product_sort'
  | 'product_source'
  | 'product_title'
  | 'sections'
> = {
  product_categories: ['sofa', 'table', 'bed'],
  product_groups: [],
  product_ids: [],
  product_room_type: null,
  product_sort: 'default',
  product_source: 'selected_categories',
  product_title: 'Our Products',
  sections: [
    { key: 'features', label: 'Features bar', order: 1, visible: true },
    {
      key: 'collections',
      label: 'Feature collections',
      order: 2,
      visible: true,
    },
    { key: 'products', label: 'Product list', order: 3, visible: true },
    { key: 'inspiration', label: 'Room inspiration', order: 4, visible: true },
    { key: 'tips', label: 'Tips & Tricks', order: 5, visible: true },
    { key: 'share', label: 'Share setup', order: 6, visible: true },
  ],
}

const inputClass =
  'w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-mint focus:ring-1 focus:ring-brand-mint'

const DEFAULT_MAX_FILTER_PRICE = 100000000
const PRICE_STEP = 500000

const sortSections = (sections: HomeLayoutSection[]) =>
  [...sections].sort((a, b) => a.order - b.order)

const getProductImage = (product: Product) =>
  product.images?.[0]?.image_url || product.image_url || ''

const getProductPrice = (product: Product) =>
  Number(product.real_price || 0) ||
  (Number(product.sales || 0) > 0
    ? Number(product.origin_price || 0) * (1 - Number(product.sales || 0) / 100)
    : Number(product.origin_price || 0))

export default function AdminHomeLayoutPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [productGroups, setProductGroups] = useState<HomeProductGroup[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    DEFAULT_CONFIG.product_categories,
  )
  const [sections, setSections] = useState<HomeLayoutSection[]>(
    DEFAULT_CONFIG.sections,
  )

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftProducts, setDraftProducts] = useState<Product[]>([])

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterRoom, setFilterRoom] = useState('')
  const [filterMinPrice, setFilterMinPrice] = useState('0')
  const [filterMaxPrice, setFilterMaxPrice] = useState(
    String(DEFAULT_MAX_FILTER_PRICE),
  )
  const [maxFilterPrice, setMaxFilterPrice] = useState(DEFAULT_MAX_FILTER_PRICE)
  const [filterSort, setFilterSort] = useState('name_asc')
  const [productResults, setProductResults] = useState<Product[]>([])

  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const draftIds = useMemo(
    () => new Set(draftProducts.map((product) => product.id)),
    [draftProducts],
  )

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      const [[config, configError], [categoryList]] = await Promise.all([
        homeLayoutModel.getConfig(),
        categoryModel.getAllNoPaginate({ display: 'all', limit: 100 }),
      ])

      if (configError) {
        toast.error(configError.message || 'Không tải được cấu hình trang chủ')
      }

      const nextConfig = config || DEFAULT_CONFIG
      let groups: HomeProductGroup[] = []

      if (nextConfig.product_groups?.length) {
        groups = nextConfig.product_groups
      } else if (nextConfig.product_items?.length) {
        groups = [
          {
            id: 'legacy-products',
            order: 1,
            product_ids: nextConfig.product_ids || [],
            product_items: nextConfig.product_items,
            title: nextConfig.product_title || 'Our Products',
          },
        ]
      }

      setProductGroups(sortGroups(groups))
      setSelectedCategories(
        nextConfig.product_categories || DEFAULT_CONFIG.product_categories,
      )
      setSections(sortSections(nextConfig.sections || DEFAULT_CONFIG.sections))
      setCategories(categoryList || [])
      setIsLoading(false)
    }

    loadData()
  }, [])

  useEffect(() => {
    if (isModalOpen) searchProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCategory, filterRoom, filterMinPrice, filterMaxPrice, filterSort])

  const openCreateModal = () => {
    setEditingGroupId(null)
    setDraftTitle('')
    setDraftProducts([])
    setProductResults([])
    setIsModalOpen(true)
  }

  const openEditModal = (group: HomeProductGroup) => {
    setEditingGroupId(group.id)
    setDraftTitle(group.title)
    setDraftProducts(group.product_items || [])
    setProductResults(group.product_items || [])
    setIsModalOpen(true)
  }

  const searchProducts = async () => {
    setIsSearching(true)
    const sortMap: Record<string, { sortBy: string; order: 'ASC' | 'DESC' }> = {
      discount_desc: { sortBy: 'sales', order: 'DESC' },
      name_asc: { sortBy: 'name', order: 'ASC' },
      price_asc: { sortBy: 'origin_price', order: 'ASC' },
      price_desc: { sortBy: 'origin_price', order: 'DESC' },
      rating_desc: { sortBy: 'rate', order: 'DESC' },
    }
    const sort = sortMap[filterSort] || sortMap.name_asc
    const [payload, error] = await productModel.getAll({
      category: filterCategory || undefined,
      limit: 24,
      maxPrice: Number(filterMaxPrice || maxFilterPrice),
      minPrice: Number(filterMinPrice || 0),
      order: sort.order,
      page: 1,
      room_type: filterRoom || undefined,
      search: searchTerm.trim() || undefined,
      sortBy: sort.sortBy,
    } as any)
    setIsSearching(false)

    if (error) {
      toast.error(error.message || 'Không tìm được sản phẩm')
      return
    }

    const nextMaxPrice = Number((payload as any)?.meta?.maxPrice || 0)
    if (nextMaxPrice > 0) {
      setMaxFilterPrice(nextMaxPrice)
      setFilterMaxPrice((current) =>
        current === String(DEFAULT_MAX_FILTER_PRICE)
          ? String(nextMaxPrice)
          : current,
      )
    }

    setProductResults(extractAdminItems<Product>(payload))
  }

  const changeMinPrice = (value: string) => {
    const nextMin = Math.min(Number(value || 0), Number(filterMaxPrice))
    setFilterMinPrice(String(nextMin))
  }

  const changeMaxPrice = (value: string) => {
    const nextMax = Math.max(
      Number(value || maxFilterPrice),
      Number(filterMinPrice),
    )
    setFilterMaxPrice(String(nextMax))
  }

  const addDraftProduct = (product: Product) => {
    if (draftIds.has(product.id)) return
    setDraftProducts((current) => [...current, product])
  }

  const removeDraftProduct = (productId: string) => {
    setDraftProducts((current) =>
      current.filter((product) => product.id !== productId),
    )
  }

  const moveDraftProduct = (index: number, direction: -1 | 1) => {
    setDraftProducts((current) => moveArrayItem(current, index, direction))
  }

  const saveDraftGroup = () => {
    if (!draftTitle.trim()) {
      toast.error('Nhập tên danh mục trước')
      return
    }

    if (!draftProducts.length) {
      toast.error('Chọn ít nhất một sản phẩm')
      return
    }

    if (editingGroupId) {
      setProductGroups((current) =>
        sortGroups(
          current.map((group) =>
            group.id === editingGroupId
              ? {
                  ...group,
                  product_ids: draftProducts.map((product) => product.id),
                  product_items: draftProducts,
                  title: draftTitle.trim(),
                }
              : group,
          ),
        ),
      )
      setIsModalOpen(false)
      toast.success('Đã cập nhật danh mục sản phẩm')
      return
    }

    const nextGroup: HomeProductGroup = {
      id: `home-group-${Date.now()}`,
      order: productGroups.length + 1,
      product_ids: draftProducts.map((product) => product.id),
      product_items: draftProducts,
      title: draftTitle.trim(),
    }

    setProductGroups((current) => [...current, nextGroup])
    setIsModalOpen(false)
    toast.success('Đã thêm một danh mục mới vào cuối danh sách')
  }

  const removeGroup = (groupId: string) => {
    setProductGroups((current) =>
      sortGroups(current.filter((group) => group.id !== groupId)),
    )
  }

  const moveGroup = (index: number, direction: -1 | 1) => {
    setProductGroups((current) =>
      moveArrayItem(sortGroups(current), index, direction).map(
        (group, itemIndex) => ({ ...group, order: itemIndex + 1 }),
      ),
    )
  }

  const toggleSelectedCategory = (categorySlug: string) => {
    setSelectedCategories((current) =>
      current.includes(categorySlug)
        ? current.filter((slug) => slug !== categorySlug)
        : [...current, categorySlug],
    )
  }

  const toggleSection = (sectionKey: HomeLayoutSection['key']) => {
    setSections((current) =>
      current.map((section) =>
        section.key === sectionKey
          ? { ...section, visible: !section.visible }
          : section,
      ),
    )
  }

  const moveSection = (index: number, direction: -1 | 1) => {
    setSections((current) =>
      moveArrayItem(sortSections(current), index, direction).map(
        (section, itemIndex) => ({ ...section, order: itemIndex + 1 }),
      ),
    )
  }

  const handleSubmit = async () => {
    setIsSaving(true)
    const sortedGroups = sortGroups(productGroups)

    const payload: Partial<HomeLayoutConfig> = {
      product_categories: selectedCategories,
      product_groups: sortedGroups.length
        ? sortedGroups.map((group, index) => ({
            id: group.id,
            order: index + 1,
            product_ids: group.product_ids,
            title: group.title,
          }))
        : [],
      sections: sortSections(sections).map((section, index) => ({
        ...section,
        order: index + 1,
      })),
    }

    const [savedConfig, error] = await homeLayoutModel.updateConfig(payload)
    setIsSaving(false)

    if (error) {
      toast.error(error.message || 'Không lưu được cấu hình trang chủ')
      return
    }

    if (savedConfig) {
      setProductGroups(sortGroups(savedConfig.product_groups || []))
      setSections(sortSections(savedConfig.sections || DEFAULT_CONFIG.sections))

      try {
        await fetch('/api/revalidate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ paths: ['/'] }),
        })
        toast.success('Đã lưu cấu hình trang chủ')
      } catch (_error) {
        toast.error('Cấu hình đã được lưu nhưng không render lại được trang chủ')
      }
    }
  }

  return (
    <div className="mx-auto max-w-[1180px] space-y-8">
      <AdminPageHeader
        actionIcon={<Save className="h-5 w-5" />}
        actionLabel={isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
        description="Quản lý các khối hiển thị và danh mục sản phẩm thủ công trên trang chủ."
        title="Bố cục trang chủ"
        onAction={() => handleSubmit()}
      />

      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <LayoutTemplate className="h-5 w-5 text-brand-mint" />
            <h2 className="text-lg font-black text-slate-900">
              Các danh mục sản phẩm trang chủ
            </h2>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {sortGroups(productGroups).map((group, index) => (
            <div
              key={group.id}
              className="rounded-md border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    {group.product_ids.length} sản phẩm · Vị trí {index + 1}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="rounded-md border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint"
                    type="button"
                    onClick={() => openEditModal(group)}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-md border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:opacity-40"
                    disabled={index === 0}
                    type="button"
                    onClick={() => moveGroup(index, -1)}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-md border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:opacity-40"
                    disabled={index === productGroups.length - 1}
                    type="button"
                    onClick={() => moveGroup(index, 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-md bg-white p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                    type="button"
                    onClick={() => removeGroup(group.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {(group.product_items || []).slice(0, 4).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-2 rounded-md bg-white p-2"
                  >
                    <ProductThumb product={product} />
                    <p className="truncate text-xs font-bold text-slate-700">
                      {product.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {!isLoading && !productGroups.length && (
            <p className="rounded-md border border-dashed border-slate-200 p-6 text-sm font-semibold text-slate-500">
              Chưa có danh mục sản phẩm nào. Bấm Thêm danh mục để thêm danh sách
              mới.
            </p>
          )}

          <button
            className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-brand-mint/60 bg-brand-mint/5 px-4 py-4 text-sm font-black text-brand-mint transition hover:bg-brand-mint/10"
            type="button"
            onClick={openCreateModal}
          >
            <Plus className="h-4 w-4" />
            Thêm danh mục
          </button>
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Category List</h2>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Chọn các danh mục sẽ hiển thị ở phần Category List trên trang chủ.
            </p>
          </div>
          <div className="text-sm font-medium text-slate-500">
            {selectedCategories.length} danh mục được chọn
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((category) => {
            const isSelected = selectedCategories.includes(category.slug)
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleSelectedCategory(category.slug)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? 'border-brand-mint bg-brand-mint text-white'
                    : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {category.name}
              </button>
            )
          })}
          {!categories.length && (
            <p className="text-sm text-slate-500">
              Không có danh mục nào để chọn.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-lg font-black text-slate-900">
            Các khối trang chủ
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Hero luôn nằm trên cùng. Các khối này sẽ hiện ở bên dưới.
          </p>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {sortSections(sections).map((section, index) => (
            <div
              key={section.key}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-black text-slate-900">
                  {section.label}
                </p>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Vị trí {index + 1}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={index === 0}
                  type="button"
                  onClick={() => moveSection(index, -1)}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={index === sections.length - 1}
                  type="button"
                  onClick={() => moveSection(index, 1)}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-black transition ${
                    section.visible
                      ? 'bg-brand-mint text-white hover:bg-brand-mint/90'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                  type="button"
                  onClick={() => toggleSection(section.key)}
                >
                  {section.visible ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                  {section.visible ? 'Hiện' : 'Ẩn'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4">
          <div className="max-h-[92vh] w-full max-w-[1120px] overflow-y-auto rounded-lg bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  {editingGroupId
                    ? 'Chỉnh danh mục sản phẩm'
                    : 'Tạo danh mục sản phẩm'}
                </h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Mỗi lần lưu sẽ tạo một danh mục mới độc lập và thêm vào cuối
                  danh sách trang chủ.
                </p>
              </div>
              <button
                className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                type="button"
                onClick={() => setIsModalOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-[1fr_380px]">
              <div className="space-y-5">
                <label className="block" htmlFor="home-layout-draft-title">
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                    Tên danh mục
                  </span>
                  <input
                    className={inputClass}
                    id="home-layout-draft-title"
                    placeholder="Ví dụ: Sofa phòng khách nổi bật"
                    value={draftTitle}
                    onChange={(event) => setDraftTitle(event.target.value)}
                  />
                </label>

                <ProductFilters
                  categories={categories}
                  filterCategory={filterCategory}
                  filterMaxPrice={filterMaxPrice}
                  filterMinPrice={filterMinPrice}
                  filterRoom={filterRoom}
                  filterSort={filterSort}
                  maxFilterPrice={maxFilterPrice}
                  searchTerm={searchTerm}
                  onChangeCategory={setFilterCategory}
                  onChangeMaxPrice={changeMaxPrice}
                  onChangeMinPrice={changeMinPrice}
                  onChangeRoom={setFilterRoom}
                  onChangeSearch={setSearchTerm}
                  onChangeSort={setFilterSort}
                  onSearch={searchProducts}
                />

                <div className="grid gap-3">
                  {productResults.map((product) => {
                    const added = draftIds.has(product.id)

                    return (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 rounded-md border border-slate-200 bg-white p-3"
                      >
                        <ProductThumb product={product} />
                        <ProductSummary product={product} />
                        <button
                          className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-black transition ${
                            added
                              ? 'bg-slate-100 text-slate-400'
                              : 'bg-brand-mint text-white hover:bg-brand-mint/90'
                          }`}
                          disabled={added}
                          type="button"
                          onClick={() => addDraftProduct(product)}
                        >
                          <Plus className="h-4 w-4" />
                          {added ? 'Đã thêm' : 'Thêm'}
                        </button>
                      </div>
                    )
                  })}

                  {!isSearching && !productResults.length && (
                    <p className="rounded-md border border-dashed border-slate-200 p-5 text-sm font-semibold text-slate-500">
                      Dùng bộ lọc để tìm sản phẩm cần đưa lên trang chủ.
                    </p>
                  )}
                </div>
              </div>

              <aside className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">
                  Sản phẩm đã chọn
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  Thứ tự này sẽ dùng trong danh mục.
                </p>

                <div className="mt-4 space-y-3">
                  {draftProducts.map((product, index) => (
                    <SelectedProductRow
                      key={product.id}
                      index={index}
                      isLast={index === draftProducts.length - 1}
                      product={product}
                      onMove={moveDraftProduct}
                      onRemove={removeDraftProduct}
                    />
                  ))}

                  {!draftProducts.length && (
                    <p className="rounded-md border border-dashed border-slate-200 p-5 text-sm font-semibold text-slate-500">
                      Chưa chọn sản phẩm nào.
                    </p>
                  )}
                </div>
              </aside>
            </div>

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button
                className="rounded-md border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
                type="button"
                onClick={() => setIsModalOpen(false)}
              >
                Hủy
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-md bg-brand-mint px-5 py-3 text-sm font-black text-white transition hover:bg-brand-mint/90"
                type="button"
                onClick={saveDraftGroup}
              >
                <Save className="h-4 w-4" />
                {editingGroupId ? 'Cập nhật danh mục' : 'Lưu danh mục'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ProductFilters({
  categories,
  filterCategory,
  filterMaxPrice,
  filterMinPrice,
  filterRoom,
  filterSort,
  maxFilterPrice,
  searchTerm,
  onChangeCategory,
  onChangeMaxPrice,
  onChangeMinPrice,
  onChangeRoom,
  onChangeSearch,
  onChangeSort,
  onSearch,
}: {
  categories: Category[]
  filterCategory: string
  filterMaxPrice: string
  filterMinPrice: string
  filterRoom: string
  filterSort: string
  maxFilterPrice: number
  searchTerm: string
  onChangeCategory: (value: string) => void
  onChangeMaxPrice: (value: string) => void
  onChangeMinPrice: (value: string) => void
  onChangeRoom: (value: string) => void
  onChangeSearch: (value: string) => void
  onChangeSort: (value: string) => void
  onSearch: () => void
}) {
  const roomCategories = useMemo(
    () =>
      filterRoom
        ? categories.filter((category) => category.room_type === filterRoom)
        : categories,
    [categories, filterRoom],
  )

  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="md:col-span-2" htmlFor="home-layout-search-term">
          <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
            Tìm sản phẩm
          </span>
          <div className="flex gap-2">
            <input
              className={inputClass}
              id="home-layout-search-term"
              placeholder="Tên, mã sản phẩm..."
              value={searchTerm}
              onChange={(event) => onChangeSearch(event.target.value)}
            />
            <button
              className="inline-flex items-center justify-center rounded-md bg-brand-mint px-4 text-white transition hover:bg-brand-mint/90"
              type="button"
              onClick={onSearch}
            >
              <Search className="h-5 w-5" />
            </button>
          </div>
        </label>

        <label htmlFor="home-layout-room-filter">
          <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
            Phòng
          </span>
          <select
            className={inputClass}
            id="home-layout-room-filter"
            value={filterRoom}
            onChange={(event) => {
              onChangeRoom(event.target.value)
              onChangeCategory('')
            }}
          >
            <option value="">Tất cả phòng</option>
            <option value="living_room">Living room</option>
            <option value="bedroom">Bedroom</option>
            <option value="dining_room">Dining room</option>
            <option value="home_office">Home office</option>
          </select>
        </label>

        <label htmlFor="home-layout-category-filter">
          <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
            Danh mục
          </span>
          <select
            className={inputClass}
            id="home-layout-category-filter"
            value={filterCategory}
            onChange={(event) => onChangeCategory(event.target.value)}
          >
            <option value="">Tất cả danh mục</option>
            {roomCategories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-3">
          <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
            Giá
          </span>
          <div className="rounded-md border border-slate-200 bg-white p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <PriceInput
                label="Từ"
                max={maxFilterPrice}
                min={0}
                value={filterMinPrice}
                onChange={onChangeMinPrice}
              />
              <PriceInput
                label="Đến"
                max={maxFilterPrice}
                min={0}
                value={filterMaxPrice}
                onChange={onChangeMaxPrice}
              />
            </div>
            <PriceRange
              label="Từ"
              max={maxFilterPrice}
              min={0}
              value={filterMinPrice}
              onChange={onChangeMinPrice}
            />
            <PriceRange
              label="Đến"
              max={maxFilterPrice}
              min={Number(filterMinPrice || 0)}
              value={filterMaxPrice}
              onChange={onChangeMaxPrice}
            />
          </div>
        </div>

        <label htmlFor="home-layout-sort-filter">
          <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
            Sắp xếp để chọn
          </span>
          <select
            className={inputClass}
            id="home-layout-sort-filter"
            value={filterSort}
            onChange={(event) => onChangeSort(event.target.value)}
          >
            <option value="name_asc">Tên A-Z</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="discount_desc">Giảm giá nhiều nhất</option>
            <option value="rating_desc">Đánh giá cao nhất</option>
          </select>
        </label>
      </div>
    </div>
  )
}

function PriceInput({
  label,
  max,
  min,
  value,
  onChange,
}: {
  label: string
  max: number
  min: number
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label htmlFor={`home-layout-price-${label.toLowerCase()}`}>
      <span className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
        {label}
      </span>
      <div className="flex items-center rounded-md border border-slate-200 px-3 py-2">
        <input
          className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
          id={`home-layout-price-${label.toLowerCase()}`}
          inputMode="numeric"
          value={formatNumberInput(value)}
          onChange={(event) => {
            const parsed = parseNumberInput(event.target.value)
            const clamped = Math.min(Math.max(parsed, min), max)
            onChange(String(clamped))
          }}
        />
        <span className="ml-2 text-xs font-bold text-slate-400">đ</span>
      </div>
    </label>
  )
}

function PriceRange({
  label,
  max,
  min,
  value,
  onChange,
}: {
  label: string
  max: number
  min: number
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="mt-3">
      <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-500">
        <span>{label}</span>
        <span>{Number(value || 0).toLocaleString('vi-VN')} đ</span>
      </div>
      <input
        className="w-full accent-brand-mint"
        max={max}
        min={min}
        step={PRICE_STEP}
        type="range"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

function SelectedProductRow({
  index,
  isLast,
  product,
  onMove,
  onRemove,
}: {
  index: number
  isLast: boolean
  product: Product
  onMove: (index: number, direction: -1 | 1) => void
  onRemove: (productId: string) => void
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <div className="flex items-center gap-3">
        <ProductThumb product={product} />
        <ProductSummary product={product} />
        <button
          className="rounded-md p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
          type="button"
          onClick={() => onRemove(product.id)}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:opacity-40"
          disabled={index === 0}
          type="button"
          onClick={() => onMove(index, -1)}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <button
          className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:border-brand-mint hover:text-brand-mint disabled:opacity-40"
          disabled={isLast}
          type="button"
          onClick={() => onMove(index, 1)}
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

function ProductSummary({ product }: { product: Product }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-black text-slate-900">
        {product.name}
      </p>
      <p className="text-xs font-semibold text-slate-400">
        {product.category?.name || 'Chưa phân loại'} ·{' '}
        {getProductPrice(product).toLocaleString('vi-VN')} đ
      </p>
    </div>
  )
}

function ProductThumb({ product }: { product: Product }) {
  const imageUrl = getProductImage(product)

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100">
      {imageUrl ? (
        <img
          alt={product.name}
          className="h-full w-full object-cover"
          src={optimizeCloudinaryUrl(imageUrl)}
        />
      ) : (
        <LayoutTemplate className="h-5 w-5 text-slate-300" />
      )}
    </div>
  )
}

function sortGroups(groups: HomeProductGroup[]) {
  return [...groups]
    .sort((a, b) => a.order - b.order)
    .map((group, index) => ({ ...group, order: index + 1 }))
}

function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1) {
  const nextIndex = index + direction
  if (nextIndex < 0 || nextIndex >= items.length) return items

  const next = [...items]
  const [moved] = next.splice(index, 1)
  next.splice(nextIndex, 0, moved)
  return next
}

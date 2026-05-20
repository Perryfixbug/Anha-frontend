'use client'

import { useMemo, useState, useEffect } from 'react'
import { Search, Trash2, Loader } from 'lucide-react'
import { Product } from '@/types'
import { RoomType } from '@/types/model/roomset'

export interface RoomProductFormItem {
  public_id: string
  quantity: number
}

interface CategoryOption {
  id: string
  name: string
}

interface RoomProductSelectorProps {
  roomTypeValue: RoomType | ''
  productsMatchedRoomType: Product[]
  productItems: RoomProductFormItem[]
  productStockMap: Map<string, number>
  onAddProduct: (productId: string) => void
  onProductChange: (
    index: number,
    key: keyof RoomProductFormItem,
    value: string | number,
  ) => void
  onRemoveProduct: (index: number) => void
  onSearchProducts?: (query: string) => Promise<void> | void
  isSearchingProducts?: boolean
}

const formatCategoryName = (value?: string | null) => {
  const raw = String(value || '').trim()
  if (!raw) return ''

  const normalized = raw
    .replace(/[_-]+/g, ' ')
    .replace(/\blivingroom\b/gi, 'living room')
    .replace(/\bbedroom\b/gi, 'bed room')
    .replace(/\bdiningroom\b/gi, 'dining room')
    .replace(/\bhomeoffice\b/gi, 'home office')
    .replace(/\s+/g, ' ')
    .trim()

  return normalized
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const formatMoney = (amount: number, currency?: string) => {
  return `${Number(amount || 0).toLocaleString('vi-VN')} ${currency || 'VND'}`
}

export const RoomProductSelector = ({
  roomTypeValue,
  productsMatchedRoomType,
  productItems,
  productStockMap,
  onAddProduct,
  onProductChange,
  onRemoveProduct,
  onSearchProducts,
  isSearchingProducts = false,
}: RoomProductSelectorProps) => {
  const [productSearchQuery, setProductSearchQuery] = useState('')
  const [productCategoryFilter, setProductCategoryFilter] = useState('')

  // Trigger API search when query changes (with debouncing)
  useEffect(() => {
    if (!onSearchProducts) return

    const timer = setTimeout(() => {
      onSearchProducts(productSearchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [productSearchQuery, onSearchProducts])

  const availableCategories = useMemo(() => {
    const categories = productsMatchedRoomType
      .map((product: any) => product?.category)
      .filter((category): category is CategoryOption =>
        Boolean(category?.id && category?.name),
      )

    return Array.from(new Map(categories.map((cat) => [cat.id, cat])).values())
  }, [productsMatchedRoomType])

  const filteredProducts = useMemo(() => {
    let filtered = productsMatchedRoomType

    if (productCategoryFilter) {
      filtered = filtered.filter(
        (product) => product.category?.id === productCategoryFilter,
      )
    }

    // Only do client-side search filtering if API search is not available
    if (!onSearchProducts && productSearchQuery.trim()) {
      const query = productSearchQuery.toLowerCase().trim()
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.code.toLowerCase().includes(query),
      )
    }

    return filtered
  }, [
    productsMatchedRoomType,
    productCategoryFilter,
    productSearchQuery,
    onSearchProducts,
  ])

  const productMetaMap = useMemo(
    () =>
      new Map(
        productsMatchedRoomType.map((product) => [
          product.public_id,
          {
            origin_price: Number((product as any).origin_price) || 0,
            currency: (product as any).currency || 'VND',
          },
        ]),
      ),
    [productsMatchedRoomType],
  )

  const totalSelectedPrice = useMemo(
    () =>
      productItems.reduce((sum, item) => {
        const productMeta = productMetaMap.get(item.public_id)
        return (
          sum + (productMeta?.origin_price || 0) * (Number(item.quantity) || 0)
        )
      }, 0),
    [productItems, productMetaMap],
  )

  const summaryCurrency = useMemo(() => {
    for (const item of productItems) {
      const currency = productMetaMap.get(item.public_id)?.currency
      if (currency) return currency
    }
    return 'VND'
  }, [productItems, productMetaMap])

  return (
    <div className="space-y-2">
      {roomTypeValue && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-600 uppercase">
              Tìm kiếm sản phẩm
            </p>
            <div className="relative mt-1">
              {isSearchingProducts ? (
                <Loader className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 animate-spin" />
              ) : (
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              )}
              <input
                aria-label="Tìm kiếm sản phẩm"
                className="w-full bg-white border border-slate-200 rounded px-3 py-2 pl-9 text-sm font-medium focus:border-brand-mint focus:outline-none transition-all"
                id="product-search"
                placeholder="Tìm theo tên hoặc mã sản phẩm..."
                type="text"
                value={productSearchQuery}
                onChange={(e) => setProductSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-600 uppercase">
              Lọc theo danh mục
            </p>
            <select
              aria-label="Lọc theo danh mục"
              className="mt-1 w-full bg-white border border-slate-200 rounded px-3 py-2 text-sm font-medium focus:border-brand-mint focus:outline-none transition-all appearance-none cursor-pointer"
              id="product-category"
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
            >
              <option value="">Tất cả danh mục</option>
              {availableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {formatCategoryName(category.name)}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <p className="text-xs text-slate-600 font-bold mb-2">
              Tìm thấy{' '}
              <span className="text-slate-900">{filteredProducts.length}</span>{' '}
              sản phẩm - Nhấn vào sản phẩm để thêm:
            </p>
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {filteredProducts
                  .filter(
                    (product) =>
                      !productItems.some(
                        (item) => item.public_id === product.public_id,
                      ),
                  )
                  .map((product) => (
                    <button
                      key={product.id}
                      className="p-2 text-left rounded border border-slate-200 bg-white hover:bg-brand-mint/10 hover:border-brand-mint transition-all text-xs"
                      type="button"
                      onClick={() => onAddProduct(product.public_id)}
                    >
                      <p className="font-semibold text-slate-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-slate-500 text-[10px]">
                        {product.code} - Còn {Number(product.quantity) || 0} sản
                        phẩm
                      </p>
                      <p className="text-[10px] font-bold text-slate-700">
                        Giá:{' '}
                        {formatMoney(
                          Number((product as any).origin_price) || 0,
                          (product as any).currency,
                        )}
                      </p>
                    </button>
                  ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 py-2">
                Không tìm thấy sản phẩm phù hợp
              </div>
            )}
          </div>
        </div>
      )}

      {productItems.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          {roomTypeValue
            ? 'Chưa có sản phẩm nào. Nhấn vào sản phẩm ở trên để gán.'
            : 'Chọn loại phòng trước để xem danh sách sản phẩm.'}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-600 ml-1">
            Sản phẩm đã chọn ({productItems.length}):
          </p>
          {productItems.map((item, index) => {
            const selectedIds = productItems
              .filter((_, idx) => idx !== index)
              .map((it) => it.public_id)
            const stock = productStockMap.get(item.public_id) || 0
            const isExceeded = Number(item.quantity) > stock
            const productMeta = productMetaMap.get(item.public_id)
            const unitPrice = productMeta?.origin_price || 0
            const lineTotal = unitPrice * (Number(item.quantity) || 0)
            const lineCurrency = productMeta?.currency || 'VND'

            return (
              <div
                key={`${item.public_id || 'new'}-${index}`}
                className="grid grid-cols-12 gap-2 items-start"
              >
                <div className="col-span-8">
                  <select
                    aria-label="Chọn sản phẩm"
                    className="w-full bg-slate-50 border-2 border-transparent px-3 py-2.5 text-sm font-semibold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    value={item.public_id}
                    onChange={(e) =>
                      onProductChange(index, 'public_id', e.target.value)
                    }
                  >
                    <option value="">Chọn sản phẩm</option>
                    {productsMatchedRoomType
                      .filter(
                        (product) =>
                          !selectedIds.includes(product.public_id) ||
                          product.public_id === item.public_id,
                      )
                      .map((product) => (
                        <option key={product.id} value={product.public_id}>
                          {product.name} ({product.code}) - còn{' '}
                          {Number(product.quantity) || 0} - giá{' '}
                          {formatMoney(
                            Number((product as any).origin_price) || 0,
                            (product as any).currency,
                          )}
                        </option>
                      ))}
                  </select>
                  {item.public_id && (
                    <p
                      className={`mt-1 text-[11px] ${
                        isExceeded
                          ? 'text-rose-600 font-bold'
                          : 'text-slate-500'
                      }`}
                    >
                      Kho còn lại: {stock} | Số lượng trong room:{' '}
                      {item.quantity}
                      {' | '}Đơn giá: {formatMoney(unitPrice, lineCurrency)}
                      {' | '}Thành tiền: {formatMoney(lineTotal, lineCurrency)}
                      {isExceeded
                        ? ' (vượt tồn kho -> room sẽ tự chuyển không khả dụng)'
                        : ''}
                    </p>
                  )}
                </div>

                <input
                  aria-label="Số lượng"
                  className="col-span-3 bg-slate-50 border-2 border-transparent px-3 py-2.5 text-sm font-semibold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                  min={1}
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    onProductChange(index, 'quantity', Number(e.target.value))
                  }
                />

                <button
                  aria-label="Xóa sản phẩm khỏi room"
                  className="col-span-1 text-rose-500 hover:text-rose-600"
                  type="button"
                  onClick={() => onRemoveProduct(index)}
                >
                  <Trash2 className="h-4 w-4 mx-auto" />
                </button>
              </div>
            )
          })}

          <div className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-right">
            <p className="text-xs text-slate-500 font-semibold uppercase">
              Tổng
            </p>
            <p className="text-sm font-black text-slate-900">
              {formatMoney(totalSelectedPrice, summaryCurrency)}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

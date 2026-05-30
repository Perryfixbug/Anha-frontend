'use client'

import { useMemo, useState } from 'react'
import { Check, Search, X } from 'lucide-react'

import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { Product } from '@/types'
import { formatPrice } from '@/utils/format-price'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

interface ProductPickerDialogProps {
  isOpen: boolean
  products: Product[]
  title?: string
  selectedProductIds?: string[]
  onOpenChange: (value: boolean) => void
  onSelectProduct: (product: Product) => void
  onUnselectProduct?: (product: Product) => void
}

const getProductImage = (product?: Product | null) =>
  product?.images?.[0]?.image_url || product?.image_url || ''

const getProductPrice = (product: Product) =>
  formatPrice(product.real_price || product.origin_price || 0)

const normalize = (value?: string | null) => String(value || '').toLowerCase()

export const ProductPickerDialog = ({
  isOpen,
  products,
  title = 'Chọn sản phẩm',
  selectedProductIds = [],
  onOpenChange,
  onSelectProduct,
  onUnselectProduct,
}: ProductPickerDialogProps) => {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const categories = useMemo(() => {
    return Array.from(
      new Map(
        products
          .map((product) => product.category)
          .filter((category) => category?.id && category?.name)
          .map((category) => [category?.id, category]),
      ).values(),
    )
  }, [products])

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory = categoryId
        ? product.category?.id === categoryId
        : true
      const matchesSearch = keyword
        ? [
            product.name,
            product.code,
            product.public_id,
            product.category?.name,
            product.material,
          ].some((value) => normalize(value).includes(keyword))
        : true

      return matchesCategory && matchesSearch
    })
  }, [categoryId, products, search])

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-hidden p-0">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
          <DialogTitle className="text-xl font-black text-slate-950">
            {title}
          </DialogTitle>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 pl-9 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
                placeholder="Tìm theo tên, mã, danh mục..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-mint"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((category) => (
                <option key={category?.id} value={category?.id}>
                  {category?.name}
                </option>
              ))}
            </select>
          </div>

          <p className="mt-3 text-xs font-bold text-slate-500">
            Tìm thấy {filteredProducts.length} sản phẩm
          </p>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-4">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredProducts.map((product) => {
                const imageUrl = getProductImage(product)
                const isSelected =
                  selectedProductIds.includes(product.id) ||
                  selectedProductIds.includes(product.public_id)

                return (
                  <button
                    key={product.id}
                    className={`flex items-center gap-3 rounded-md border p-3 text-left transition ${
                      isSelected
                        ? 'border-brand-mint bg-brand-mint/10'
                        : 'border-slate-200 bg-white hover:border-brand-mint hover:bg-slate-50'
                    }`}
                    type="button"
                    onClick={() => {
                      if (isSelected && onUnselectProduct) {
                        onUnselectProduct(product)
                        return
                      }
                      onSelectProduct(product)
                    }}
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100 text-xs font-black text-slate-400">
                      {imageUrl ? (
                        <img
                          alt={product.name}
                          className="h-full w-full object-cover"
                          src={optimizeCloudinaryUrl(imageUrl)}
                        />
                      ) : (
                        'SP'
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <p className="line-clamp-2 flex-1 text-sm font-black text-slate-900">
                          {product.name}
                        </p>
                        {isSelected && (
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-mint text-white">
                            {onUnselectProduct ? (
                              <X className="h-3.5 w-3.5" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {product.code || product.public_id} - Còn{' '}
                        {Number(product.quantity) || 0}
                      </p>
                      <p className="mt-1 text-xs font-black text-slate-700">
                        {getProductPrice(product)}
                      </p>
                      {product.category?.name && (
                        <p className="mt-1 text-xs font-semibold text-brand-mint">
                          {product.category.name}
                        </p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="py-10 text-center text-sm font-semibold text-slate-500">
              Không tìm thấy sản phẩm phù hợp.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { getProductImage as getAdminProductImage }

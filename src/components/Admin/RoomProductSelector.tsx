'use client'

import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Product } from '@/types'
import { RoomType } from '@/types/model/roomset'
import { ProductPickerDialog } from '@/components/Admin/ProductPickerDialog'
import { parseNumberInput } from '@/utils/admin-numeric-input'

export interface RoomProductFormItem {
  public_id: string
  quantity: number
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
  isSearchingProducts?: boolean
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
  isSearchingProducts = false,
}: RoomProductSelectorProps) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false)

  const productMetaMap = useMemo(
    () =>
      new Map(
        productsMatchedRoomType.map((product) => [
          product.public_id,
          {
            currency: (product as any).currency || 'VND',
            name: product.name,
            origin_price: Number((product as any).origin_price) || 0,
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

  const selectedProductIds = useMemo(
    () => productItems.map((item) => item.public_id).filter(Boolean),
    [productItems],
  )

  return (
    <div className="space-y-3">
      {roomTypeValue ? (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <button
            className="inline-flex items-center gap-2 rounded-md bg-brand-mint px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-mint/90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSearchingProducts}
            type="button"
            onClick={() => setIsPickerOpen(true)}
          >
            <Plus className="h-4 w-4" />
            {isSearchingProducts ? 'Đang tải sản phẩm...' : 'Thêm sản phẩm'}
          </button>
          <p className="mt-2 text-xs font-semibold text-slate-500">
            Danh sách sản phẩm đã được lọc theo loại phòng ở trên.
          </p>
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          Chọn loại phòng trước để xem danh sách sản phẩm.
        </div>
      )}

      <ProductPickerDialog
        isOpen={isPickerOpen}
        products={productsMatchedRoomType}
        selectedProductIds={selectedProductIds}
        title="Thêm sản phẩm vào bộ phòng"
        onOpenChange={setIsPickerOpen}
        onSelectProduct={(product) => {
          if (!product.public_id) return
          if (selectedProductIds.includes(product.public_id)) return
          onAddProduct(product.public_id)
        }}
        onUnselectProduct={(product) => {
          const index = productItems.findIndex(
            (item) => item.public_id === product.public_id,
          )
          if (index >= 0) {
            onRemoveProduct(index)
          }
        }}
      />

      {productItems.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          Chưa có sản phẩm nào. Nhấn Thêm sản phẩm để gán vào bộ phòng.
        </div>
      ) : (
        <div className="space-y-2">
          <p className="ml-1 text-xs font-bold text-slate-600">
            Sản phẩm đã chọn ({productItems.length})
          </p>

          {productItems.map((item, index) => {
            const stock = productStockMap.get(item.public_id) || 0
            const isExceeded = Number(item.quantity) > stock
            const productMeta = productMetaMap.get(item.public_id)
            const unitPrice = productMeta?.origin_price || 0
            const lineTotal = unitPrice * (Number(item.quantity) || 0)
            const lineCurrency = productMeta?.currency || 'VND'

            return (
              <div
                key={`${item.public_id || 'new'}-${index}`}
                className="grid grid-cols-12 items-start gap-2 rounded-md border border-slate-200 bg-white p-3"
              >
                <div className="col-span-8">
                  <p className="text-sm font-bold text-slate-900">
                    {productMeta?.name || item.public_id}
                  </p>
                  <p
                    className={`mt-1 text-[11px] ${
                      isExceeded ? 'font-bold text-rose-600' : 'text-slate-500'
                    }`}
                  >
                    Kho còn lại: {stock} | Đơn giá:{' '}
                    {formatMoney(unitPrice, lineCurrency)} | Thành tiền:{' '}
                    {formatMoney(lineTotal, lineCurrency)}
                    {isExceeded ? ' | Vượt tồn kho' : ''}
                  </p>
                </div>

                <input
                  aria-label="Số lượng"
                  className="col-span-3 rounded-sm border-2 border-transparent bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none transition-all focus:border-brand-mint/20 focus:bg-white"
                  inputMode="numeric"
                  value={String(item.quantity)}
                  onChange={(e) => {
                    const parsed = parseNumberInput(e.target.value)
                    onProductChange(index, 'quantity', parsed > 0 ? parsed : 1)
                  }}
                />

                <button
                  aria-label="Xóa sản phẩm khỏi room"
                  className="col-span-1 text-rose-500 hover:text-rose-600"
                  type="button"
                  onClick={() => onRemoveProduct(index)}
                >
                  <Trash2 className="mx-auto h-4 w-4" />
                </button>
              </div>
            )
          })}

          <div className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-right">
            <p className="text-xs font-semibold uppercase text-slate-500">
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

interface CategoryFilterProps {
  showFilter: boolean
  availabilityOpen: boolean
  priceOpen: boolean
  inStockCount: number
  outOfStockCount: number
  draftInStockOnly: boolean
  draftOutOfStockOnly: boolean
  draftMinPrice: string
  draftMaxPrice: string
  maxFilterPrice: number
  minPriceDisplay: string
  maxPriceDisplay: string
  onToggleAvailability: () => void
  onTogglePrice: () => void
  onChangeDraftInStock: (value: boolean) => void
  onChangeDraftOutOfStock: (value: boolean) => void
  onChangeDraftMinPrice: (value: string) => void
  onChangeDraftMaxPrice: (value: string) => void
  onApply: () => void
}

export function CategoryFilter({
  showFilter,
  availabilityOpen,
  priceOpen,
  inStockCount,
  outOfStockCount,
  draftInStockOnly,
  draftOutOfStockOnly,
  draftMinPrice,
  draftMaxPrice,
  maxFilterPrice,
  minPriceDisplay,
  maxPriceDisplay,
  onToggleAvailability,
  onTogglePrice,
  onChangeDraftInStock,
  onChangeDraftOutOfStock,
  onChangeDraftMinPrice,
  onChangeDraftMaxPrice,
  onApply,
}: CategoryFilterProps) {
  if (!showFilter) return null

  return (
    <aside className="w-full md:w-64 lg:w-72 bg-[#FCF8F3] border border-black/10 rounded-sm p-4">
      {/* Availability */}
      <div className="mb-6">
        <button
          className="flex items-center justify-between w-full text-sm font-semibold text-brand-dark"
          type="button"
          onClick={onToggleAvailability}
        >
          <span>Availability</span>
          <span className="text-xs text-gray-500">
            {availabilityOpen ? '▴' : '▾'}
          </span>
        </button>
        {availabilityOpen && (
          <div className="mt-3 space-y-2 text-sm text-brand-dark">
            {/* Đã sửa lỗi label ESLint bằng cách thêm htmlFor và id */}
            <label
              className="flex items-center gap-2 cursor-pointer"
              htmlFor="filter-in-stock"
            >
              <input
                checked={draftInStockOnly}
                className="accent-brand-mint"
                id="filter-in-stock"
                type="checkbox"
                onChange={(e) => onChangeDraftInStock(e.target.checked)}
              />
              <span>In stock</span>
              <span className="text-gray-400 text-xs">({inStockCount})</span>
            </label>
            <label
              className="flex items-center gap-2 cursor-pointer"
              htmlFor="filter-out-of-stock"
            >
              <input
                checked={draftOutOfStockOnly}
                className="accent-brand-mint"
                id="filter-out-of-stock"
                type="checkbox"
                onChange={(e) => onChangeDraftOutOfStock(e.target.checked)}
              />
              <span>Out of stock</span>
              <span className="text-gray-400 text-xs">({outOfStockCount})</span>
            </label>
          </div>
        )}
      </div>

      {/* Price */}
      <div className="mb-6">
        <button
          className="flex items-center justify-between w-full text-sm font-semibold text-brand-dark"
          type="button"
          onClick={onTogglePrice}
        >
          <span>Price</span>
          <span className="text-xs text-gray-500">{priceOpen ? '▴' : '▾'}</span>
        </button>

        {priceOpen && (
          <div className="space-y-3 text-xs text-brand-dark mt-3">
            {/* Inputs */}
            <div className="flex flex-col gap-2">
              <div className="flex-1">
                <span className="block mb-1 text-[11px] text-gray-500">
                  From
                </span>
                <div className="flex items-center border border-black/10 rounded-sm bg-white px-2 py-1.5">
                  <input
                    className="flex-1 text-xs outline-none bg-transparent"
                    max={maxFilterPrice}
                    min={0}
                    type="number"
                    value={draftMinPrice}
                    onChange={(e) => onChangeDraftMinPrice(e.target.value)}
                  />
                  <span className="ml-1 text-[11px] text-gray-500">VND</span>
                </div>
              </div>
              <div className="flex-1">
                <span className="block mb-1 text-[11px] text-gray-500">To</span>
                <div className="flex items-center border border-black/10 rounded-sm bg-white px-2 py-1.5">
                  <input
                    className="flex-1 text-xs outline-none bg-transparent"
                    max={maxFilterPrice}
                    min={0}
                    type="number"
                    value={draftMaxPrice}
                    onChange={(e) => onChangeDraftMaxPrice(e.target.value)}
                  />
                  <span className="ml-1 text-[11px] text-gray-500">VND</span>
                </div>
              </div>
            </div>

            {/* Sliders */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-gray-500">From</span>
                <span className="text-[11px] text-gray-700">
                  {minPriceDisplay} VND
                </span>
              </div>
              <input
                className="w-full accent-brand-mint"
                max={maxFilterPrice}
                min={0}
                type="range"
                value={draftMinPrice || 0}
                onChange={(e) => onChangeDraftMinPrice(e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-gray-500">To</span>
                <span className="text-[11px] text-gray-700">
                  {maxPriceDisplay} VND
                </span>
              </div>
              <input
                className="w-full accent-brand-mint"
                max={maxFilterPrice}
                min={draftMinPrice || 0}
                type="range"
                value={draftMaxPrice || maxFilterPrice}
                onChange={(e) => onChangeDraftMaxPrice(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <button
        className="mt-2 w-full text-center text-xs font-semibold text-white bg-brand-mint py-2 rounded-full hover:bg-brand-mint/90 transition-colors"
        type="button"
        onClick={onApply}
      >
        Show result
      </button>
    </aside>
  )
}

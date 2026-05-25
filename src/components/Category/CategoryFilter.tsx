interface CategoryFilterProps {
  showFilter: boolean
  availabilityOpen: boolean
  priceOpen: boolean
  draftInStockOnly: boolean
  draftMinPrice: string
  draftMaxPrice: string
  maxFilterPrice: number
  minPriceDisplay: string
  maxPriceDisplay: string
  onToggleAvailability: () => void
  onTogglePrice: () => void
  onChangeDraftInStock: (value: boolean) => void
  onChangeDraftMinPrice: (value: string) => void
  onChangeDraftMaxPrice: (value: string) => void
  onApply: () => void
}

export function CategoryFilter({
  showFilter,
  availabilityOpen,
  priceOpen,
  draftInStockOnly,
  draftMinPrice,
  draftMaxPrice,
  maxFilterPrice,
  minPriceDisplay,
  maxPriceDisplay,
  onToggleAvailability,
  onTogglePrice,
  onChangeDraftInStock,
  onChangeDraftMinPrice,
  onChangeDraftMaxPrice,
  onApply,
}: CategoryFilterProps) {
  if (!showFilter) return null

  return (
    <aside className="w-full rounded-sm border border-black/10 bg-white p-4 shadow-sm md:w-64 lg:w-72">
      <div className="border-b border-black/10 pb-4">
        <button
          className="flex w-full items-center justify-between text-sm font-semibold text-brand-dark"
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
            <label
              className="flex cursor-pointer items-center gap-2"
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
            </label>
          </div>
        )}
      </div>

      <div className="py-4">
        <button
          className="flex w-full items-center justify-between text-sm font-semibold text-brand-dark"
          type="button"
          onClick={onTogglePrice}
        >
          <span>Price</span>
          <span className="text-xs text-gray-500">{priceOpen ? '▴' : '▾'}</span>
        </button>

        {priceOpen && (
          <div className="mt-3 space-y-3 text-xs text-brand-dark">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
              <div>
                <span className="mb-1 block text-[11px] text-gray-500">
                  From
                </span>
                <div className="flex items-center rounded-sm border border-black/10 bg-[#FCF8F3] px-2 py-1.5">
                  <input
                    className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                    max={maxFilterPrice}
                    min={0}
                    type="number"
                    value={draftMinPrice}
                    onChange={(e) => onChangeDraftMinPrice(e.target.value)}
                  />
                  <span className="ml-1 text-[11px] text-gray-500">VND</span>
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] text-gray-500">To</span>
                <div className="flex items-center rounded-sm border border-black/10 bg-[#FCF8F3] px-2 py-1.5">
                  <input
                    className="min-w-0 flex-1 bg-transparent text-xs outline-none"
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

            <div>
              <div className="mb-1 flex items-center justify-between">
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
              <div className="mb-1 flex items-center justify-between">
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
        className="mt-1 w-full rounded-full bg-brand-mint py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-mint/90"
        type="button"
        onClick={onApply}
      >
        Show result
      </button>
    </aside>
  )
}

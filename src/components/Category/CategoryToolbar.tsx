interface CategoryToolbarProps {
  sortBy: 'id' | 'origin_price'
  orderBy: 'ASC' | 'DESC'
  viewMode: 'grid' | 'list'
  showFilter: boolean
  onToggleFilter: () => void
  onChangeSort: (value: 'id' | 'origin_price') => void
  onChangeOrder: (value: 'DESC' | 'ASC') => void
  onChangeViewMode: (mode: 'grid' | 'list') => void
}

export function CategoryToolbar({
  sortBy,
  orderBy,
  viewMode,
  showFilter,
  onToggleFilter,
  onChangeSort,
  onChangeOrder,
  onChangeViewMode,
}: CategoryToolbarProps) {
  return (
    <section className="border-b border-black/5">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-4">
          <button
            className="col-span-2 flex h-10 w-fit items-center gap-2 rounded-full bg-brand-mint/15 px-4 text-sm font-semibold text-brand-mint transition hover:bg-brand-mint/25 sm:col-span-1 sm:bg-transparent sm:px-0 sm:text-brand-dark sm:hover:bg-transparent"
            type="button"
            onClick={onToggleFilter}
          >
            <span>Filter</span>
            <span className="text-xs text-brand-mint sm:text-gray-400">
              {showFilter ? '▴' : '▾'}
            </span>
          </button>

          <label
            className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-brand-gray sm:flex sm:items-center sm:gap-2 sm:text-sm sm:normal-case sm:tracking-normal sm:text-brand-dark"
            htmlFor="category-sort-by"
          >
            <span>Sort by</span>
            <select
              className="h-11 rounded-sm border border-black/10 bg-white px-3 text-sm font-medium normal-case text-brand-dark shadow-sm outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint sm:h-auto sm:py-2"
              id="category-sort-by"
              value={sortBy}
              onChange={(e) =>
                onChangeSort(e.target.value as CategoryToolbarProps['sortBy'])
              }
            >
              <option value="id">Default</option>
              <option value="origin_price">Price</option>
            </select>
          </label>

          <label
            className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-brand-gray sm:flex sm:items-center sm:gap-2 sm:text-sm sm:normal-case sm:tracking-normal sm:text-brand-dark"
            htmlFor="category-order-by"
          >
            <span>Order by</span>
            <select
              className="h-11 rounded-sm border border-black/10 bg-white px-3 text-sm font-medium normal-case text-brand-dark shadow-sm outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint sm:h-auto sm:py-2"
              id="category-order-by"
              value={orderBy}
              onChange={(e) =>
                onChangeOrder(e.target.value as CategoryToolbarProps['orderBy'])
              }
            >
              <option value="ASC">ASC</option>
              <option value="DESC">DESC</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2 text-sm text-brand-dark">
          <span className="text-gray-500">View as</span>
          <button
            className={`rounded-sm px-3 py-2 ${
              viewMode === 'list'
                ? 'bg-brand-mint/20 text-brand-mint'
                : 'hover:bg-black/5'
            }`}
            type="button"
            onClick={() => onChangeViewMode('list')}
          >
            List
          </button>
          <button
            className={`rounded-sm px-3 py-2 ${
              viewMode === 'grid'
                ? 'bg-brand-mint/20 text-brand-mint'
                : 'hover:bg-black/5'
            }`}
            type="button"
            onClick={() => onChangeViewMode('grid')}
          >
            Grid
          </button>
        </div>
      </div>
    </section>
  )
}

interface CategoryToolbarProps {
  sortBy: 'default' | 'price-asc' | 'price-desc'
  viewMode: 'grid' | 'list'
  showFilter: boolean
  onToggleFilter: () => void
  onChangeSort: (value: 'default' | 'price-asc' | 'price-desc') => void
  onChangeViewMode: (mode: 'grid' | 'list') => void
}

export function CategoryToolbar({
  sortBy,
  viewMode,
  showFilter,
  onToggleFilter,
  onChangeSort,
  onChangeViewMode,
}: CategoryToolbarProps) {
  return (
    <section className="border-b border-black/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            className="flex items-center gap-2 text-sm text-brand-dark cursor-pointer select-none"
            type="button"
            onClick={onToggleFilter}
          >
            <span>Filter</span>
            <span className="text-gray-400">{showFilter ? '▴' : '▾'}</span>
          </button>

          <select
            className="text-sm border border-black/10 rounded-sm px-3 py-2 bg-white text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-mint"
            value={sortBy}
            onChange={(e) =>
              onChangeSort(e.target.value as CategoryToolbarProps['sortBy'])
            }
          >
            <option value="default">Sort by Best selling</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-sm text-brand-dark">
          <span className="text-gray-500">View as</span>
          <button
            className={`px-2 py-1 rounded-sm ${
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
            className={`px-2 py-1 rounded-sm ${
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

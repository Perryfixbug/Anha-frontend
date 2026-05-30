import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import { categoryModel } from '@/services/models/categoryModel'
import { prettyString } from '@/utils/string'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

type DropdownItem = {
  name: string
  slug?: string
  thumbnail_url?: string | null
}

const getCategoryHref = (item: DropdownItem) =>
  `/categories/${encodeURIComponent(item.slug || item.name)}`

const renderCategoryList = (categories: DropdownItem[]) => {
  if (!categories.length) {
    return (
      <div className="rounded-sm bg-[#F3E8DA] p-4 text-sm font-medium text-brand-gray">
        No categories available yet
      </div>
    )
  }

  return (
    <ul className="grid grid-cols-1 gap-3">
      {categories.map((item) => (
        <li key={item.name} className="transition-colors hover:text-brand-mint">
          <Link className="block" href={getCategoryHref(item)}>
            <div className="flex items-center gap-3 rounded-sm p-2 transition-colors hover:bg-[#F3E8DA]">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-sm bg-[#EFE5D7]">
                {item.thumbnail_url ? (
                  <img
                    alt={prettyString(item.name)}
                    className="h-full w-full object-cover"
                    src={optimizeCloudinaryUrl(item.thumbnail_url)}
                  />
                ) : null}
              </div>
              <span className="block text-[14px] font-medium text-brand-dark transition-all hover:font-bold">
                {prettyString(item.name)}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

const renderMobileDropdown = (dropdown: Record<string, DropdownItem[]>) => {
  const roomEntries = Object.entries(dropdown).filter(
    ([, categories]) => categories.length > 0,
  )

  return (
    <details className="group/product bg-[#FDF4E8]">
      <summary className="flex cursor-pointer list-none items-center justify-between border-b border-black/10 px-5 py-5 text-base font-semibold text-brand-dark">
        <span>Products</span>
        <ChevronRight className="h-5 w-5 transition group-open/product:rotate-90" />
      </summary>

      <div className="bg-[#FDF4E8]">
        {roomEntries.length ? (
          <div>
            {roomEntries.map(([roomType, categories]) => (
              <section key={roomType} className="border-b border-black/10">
                <Link
                  className="flex items-center justify-between px-5 py-4 text-lg font-bold text-brand-dark"
                  href={`/categories/${encodeURIComponent(roomType)}`}
                >
                  <span>{prettyString(roomType)}</span>
                  <span className="text-sm font-semibold text-brand-mint">
                    See all
                  </span>
                </Link>

                <div>
                  {categories.slice(0, 8).map((item) => (
                    <Link
                      key={item.name}
                      className="flex items-center gap-4 border-t border-black/10 px-5 py-3 text-base font-medium text-brand-dark transition hover:bg-white/70"
                      href={getCategoryHref(item)}
                    >
                      <span className="h-12 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F3E8DA]">
                        {item.thumbnail_url ? (
                          <img
                            alt={prettyString(item.name)}
                            className="h-full w-full object-cover"
                            src={optimizeCloudinaryUrl(item.thumbnail_url)}
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        {prettyString(item.name)}
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="px-5 py-4 text-sm font-medium text-brand-gray">
            No categories available yet
          </div>
        )}
      </div>
    </details>
  )
}

export default async function ProductDropdown({
  variant = 'desktop',
}: {
  variant?: 'desktop' | 'mobile'
}) {
  const [dropdown, error] = await categoryModel.getDropdownCategories()

  if (error || !dropdown) {
    if (variant === 'mobile') {
      return (
        <div className="border-b border-red-100 bg-[#FDF4E8] px-5 py-5 text-sm text-red-500">
          Failed to load categories
        </div>
      )
    }

    return (
      <div className="absolute left-0 top-full hidden pt-2 animate-in fade-in slide-in-from-top-1 duration-200 group-hover:block">
        <div className="flex min-w-[500px] overflow-hidden rounded-sm border border-black/10 bg-[#FDF4E8] p-6 shadow-lg">
          <div className="w-full text-center text-sm text-red-500">
            Failed to load categories
          </div>
        </div>
      </div>
    )
  }

  const defaultCategories =
    Object.values(dropdown).find((categories) => categories.length > 0) || []

  if (variant === 'mobile') {
    return renderMobileDropdown(dropdown)
  }

  return (
    <div className="absolute left-0 top-full hidden pt-2 animate-in fade-in slide-in-from-top-1 duration-200 group-hover:block">
      <div className="relative flex min-w-[625px] overflow-hidden rounded-sm border border-black/10 bg-[#FDF4E8] shadow-lg">
        <div className="w-1/3 border-r border-black/5 py-2">
          {Object.entries(dropdown).map(([roomType, categories]) => (
            <div
              key={roomType}
              className="group/sub cursor-pointer px-6 py-3 transition-colors hover:bg-[#F3E8DA]"
            >
              <Link
                className="block text-[14px] font-medium text-brand-dark group-hover/sub:font-bold"
                href={`/categories/${encodeURIComponent(roomType)}`}
              >
                {prettyString(roomType)}
              </Link>

              <div className="absolute right-0 top-0 z-10 hidden h-full w-2/3 bg-[#FDF4E8] p-6 animate-in fade-in duration-150 group-hover/sub:block">
                {renderCategoryList(categories)}
              </div>
            </div>
          ))}
        </div>

        <div className="w-2/3 bg-[#FDF4E8] p-6">
          {renderCategoryList(defaultCategories)}
        </div>
      </div>
    </div>
  )
}

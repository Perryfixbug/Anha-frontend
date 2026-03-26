'use client'

import { useEffect, useState } from 'react'
import { categoryModel } from '@/services/models/categoryModel'
import { prettyString } from '@/utils/string'
import { toSlug } from '@/utils/slugify'
import { DropdownCategory } from '@/types'
import Link from 'next/link'

export default function ProductDropdown() {
  const [dropdown, setDropdown] = useState<DropdownCategory | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDropdown = async () => {
      const [data, err] = await categoryModel.getDropdownCategories()
      if (err || !data) {
        setError(true)
      } else {
        setDropdown(data)
      }
      setLoading(false)
    }
    fetchDropdown()
  }, [])

  if (loading) {
    return (
      <div className="absolute top-full left-0 hidden group-hover:block pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
        <div className="flex bg-[#FDF4E8] shadow-lg border border-black/10 min-w-[500px] overflow-hidden rounded-sm p-6 justify-center">
          <div className="animate-pulse text-gray-400 text-sm">
            Loading categories...
          </div>
        </div>
      </div>
    )
  }

  if (error || !dropdown) {
    return (
      <div className="absolute top-full left-0 hidden group-hover:block pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
        <div className="flex bg-[#FDF4E8] shadow-lg border border-black/10 min-w-[500px] overflow-hidden rounded-sm p-6">
          <div className="w-full text-center text-red-500 text-sm">
            Failed to load categories
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute top-full left-0 hidden group-hover:block pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
      <div className="flex bg-[#FDF4E8] shadow-lg border border-black/10 min-w-[500px] overflow-hidden rounded-sm">
        {/* CỘT TRÁI: Danh mục chính */}
        <div className="w-1/3 border-r border-black/5 py-2">
          {Object.entries(dropdown).map(([roomType, categories]) => (
            <div
              key={roomType}
              className="group/sub px-6 py-3 hover:bg-[#F3E8DA] cursor-pointer transition-colors"
            >
              <span className="text-[14px] font-medium text-brand-dark group-hover/sub:font-bold">
                {prettyString(roomType)}
              </span>

              {/* VÙNG PHẢI: Hiển thị nội dung tương ứng khi hover cột trái */}
              <div className="absolute top-0 right-0 w-2/3 h-full hidden group-hover/sub:block bg-[#FDF4E8] p-6 animate-in fade-in duration-150">
                <ul className="space-y-4">
                  {categories.map((item) => {
                    const content = (
                      <span className="text-[14px] text-brand-dark hover:font-bold cursor-pointer transition-all block">
                        {prettyString(item.name)}
                      </span>
                    )
                    return (
                      <li
                        key={item.name}
                        className="hover:text-brand-mint transition-colors"
                      >
                        <Link
                          className="block"
                          href={`/categories/${toSlug(item.name)}`}
                        >
                          {content}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* VÙNG TRỐNG MẶC ĐỊNH BÊN PHẢI (Khi chưa hover vào mục nào cụ thể) */}
        <div className="w-2/3 p-6 text-gray-400 text-[13px] italic">
          Select a category to view products
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'

import { ProductCard } from '@/components/ProductCard'
import { HomeProductGroup } from '@/types'

const MAX_PRODUCT_ITEMS = 8

interface ProductGroupListProps {
  groups: HomeProductGroup[]
  title?: string
}

export default function ProductGroupList({
  groups,
  title,
}: ProductGroupListProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((current) => {
      const next = new Set(current)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {title && (
        <h2 className="text-3xl text-center md:text-4xl font-serif text-brand-dark mb-12">
          {title}
        </h2>
      )}

      <div className="space-y-20">
        {groups.map((group) => {
          const products = group.product_items || []
          const isExpanded = expandedGroups.has(group.id)
          const visibleProducts = isExpanded
            ? products
            : products.slice(0, MAX_PRODUCT_ITEMS)

          if (!products.length) return null

          return (
            <div key={group.id}>
              <div className="mb-8">
                <h3 className="text-2xl font-serif text-brand-dark">
                  {group.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {products.length > MAX_PRODUCT_ITEMS && (
                <div className="mt-16 flex justify-center">
                  <button
                    className="px-12 py-3.5 border border-brand-mint text-brand-mint hover:bg-brand-mint hover:text-white transition-all uppercase tracking-[0.15em] text-[13px] active:scale-95 shadow-sm bg-transparent"
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                  >
                    {isExpanded ? 'Show Less' : 'Show More'}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

'use client'

import { prettyString } from '@/utils/string'
import Link from 'next/link'

export default function ProductDetailBreadcrumb({
  productName,
  productCategoryName,
  productCategorySlug,
}: {
  productName: string,
  productCategoryName?: string,
  productCategorySlug?: string,
}) {
  return (
    <nav className="text-xs text-gray-500 mb-4">
      <Link className="hover:underline" href="/">
        Home
      </Link>{' '}
      {productCategoryName && productCategorySlug ? (
          <>
            / <Link className="hover:underline" href={`/categories/${productCategorySlug}`}>
              {prettyString(productCategoryName)}
            </Link>{' '}
          </>
        ) : null}
      / <span className="text-brand-dark">{productName}</span>
    </nav>
  )
}

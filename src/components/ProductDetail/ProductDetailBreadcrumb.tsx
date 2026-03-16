'use client'

import Link from 'next/link'

export default function ProductDetailBreadcrumb({
  productName,
}: {
  productName: string
}) {
  return (
    <nav className="text-xs text-gray-500 mb-4">
      <Link className="hover:underline" href="/">
        Home
      </Link>{' '}
      /{' '}
      <Link className="hover:underline" href="/products">
        Products
      </Link>{' '}
      / <span className="text-brand-dark">{productName}</span>
    </nav>
  )
}

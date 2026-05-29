'use client'

import { useEffect } from 'react'
import { productModel } from '@/services/models/productModel'

export default function ProductsPage() {
  useEffect(() => {
    async function fetchProducts() {
      const [, error] = await productModel.getAll()
      if (error) {
        throw new Error(error.message || 'Failed to load products')
      }
    }
    fetchProducts()
  }, [])

  return (
    <div>
      <h1>Products</h1>
    </div>
  )
}

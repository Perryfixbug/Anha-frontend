'use client'

import { useEffect } from 'react'
import { productModel } from '@/services/models/productModel'

export default function ProductsPage() {
  useEffect(() => {
    async function fetchProducts() {
      const [data, error] = await productModel.getAll()
      if (error) {
        throw new Error(error as any) //Error có cấu trúc nên  nhớ phải format lại
      }
      console.log(data)
      console.log(error)
    }
    fetchProducts()
  }, [])

  return (
    <div>
      <h1>Products</h1>
    </div>
  )
}

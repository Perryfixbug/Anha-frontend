'use client'

import { useState, useEffect } from 'react'
import { Hero } from '@/components/Hero'
import ProductList from '@/components/ProductList/ProductList'
import FeaturesBar from '@/components/FeaturesBar/FeaturesBar'
import FeatureCollections from '@/components/FeatureCollections/FeatureCollections'
import RoomInspiration from '@/components/RoomInspiration/RoomInspiration'
import Tips from '@/components/Tips/Tips'
import ShareSetup from '@/components/ShareSetup/ShareSetup'
import { productModel } from '@/services/models/productModel'
import { Product } from '@/types'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true)
        // Gọi API lấy 8 sản phẩm
        // Lưu ý: Backend của Trung cần xử lý 'relations' để trả về images
        const [data, error] = await productModel.getAll({
          limit: 8,
          sortBy: 'id',
          order: 'DESC',
        })

        if (!error && data) {
          const list = Array.isArray(data)
            ? data
            : (data as any)?.data ?? (data as any)?.items ?? []
          setProducts(list as Product[])
        } else {
          console.error('Lỗi khi load sản phẩm:', error)
        }
      } catch (error) {
        console.error('Lỗi khi load sản phẩm:', error)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  return (
    <main>
      <Hero />
      <FeaturesBar />
      <FeatureCollections />

      {/* Phần hiển thị sản phẩm chính */}
      {loading ? (
        <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-mint border-t-transparent rounded-full animate-spin" />
          <p className="text-brand-gray animate-pulse">
            Đang tìm kiếm những món đồ nội thất tốt nhất cho bạn...
          </p>
        </div>
      ) : (
        <ProductList products={products} title="Our Products" />
      )}

      <RoomInspiration />
      <Tips />
      <ShareSetup />
    </main>
  )
}

import { Hero } from '@/components/Hero'
import ProductList from '@/components/ProductList/ProductList'
import FeaturesBar from '@/components/FeaturesBar/FeaturesBar'
import FeatureCollections from '@/components/FeatureCollections/FeatureCollections'
import RoomInspiration from '@/components/RoomInspiration/RoomInspiration'
import Tips from '@/components/Tips/Tips'
import ShareSetup from '@/components/ShareSetup/ShareSetup'
import { productModel } from '@/services/models/productModel'
import { Product } from '@/types'

export default async function Home() {
  let products: Product[] = []
  let errorLoading = false

  try {
    // Gọi API lấy 8 sản phẩm
    const [data, error] = await productModel.getAll({
      limit: 8,
      sortBy: 'id',
      order: 'DESC',
    })

    if (!error && data) {
      products = Array.isArray(data)
        ? data
        : (data as any)?.data ?? (data as any)?.items ?? []
    } else {
      console.error('Lỗi khi load sản phẩm:', error)
      errorLoading = true
    }
  } catch (error) {
    console.error('Lỗi khi load sản phẩm:', error)
    errorLoading = true
  }

  return (
    <main>
      <Hero />
      <FeaturesBar />
      <FeatureCollections />

      {/* Phần hiển thị sản phẩm chính */}
      {errorLoading && products.length === 0 ? (
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-400 font-medium">
          Không thể tải sản phẩm. Vui lòng thử lại sau.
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

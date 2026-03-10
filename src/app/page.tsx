import { Hero } from '@/components/Hero'
import ProductList from '@/components/ProductList/ProductList'
import FeaturesBar from '@/components/FeaturesBar/FeaturesBar'
import FeatureCollections from '@/components/FeatureCollections/FeatureCollections'
import RoomInspiration from '@/components/RoomInspiration/RoomInspiration'
import { Product } from '@/types' // Import Interface chuẩn của bạn
import Tips from '@/components/Tips/Tips'
import ShareSetup from '@/components/ShareSetup/ShareSetup'
// TẠO MOCK DATA TEST GIAO DIỆN
const mockProducts: Product[] = [
  {
    id: 1,
    code: 'CH-001',
    name: 'Syltherine',
    material: 'Stylish cafe chair',
    origin_price: 3500000,
    sales: 30, // Giảm 30%
    image_url: '/syltherine.png', // Trung nhớ chuẩn bị sẵn vài ảnh trong folder public nhé
    is_new: false,
  },
  {
    id: 2,
    code: 'CH-002',
    name: 'Leviosa',
    material: 'Thép chống gỉ & Vải nhung',
    origin_price: 2500000,
    sales: 0, // Không giảm giá
    image_url: '/leviosa.png',
    is_new: false,
  },
  {
    id: 3,
    code: 'SF-003',
    name: 'Lolito',
    material: 'Luxury big sofa',
    origin_price: 14000000,
    sales: 50, // Giảm 50%
    image_url: '/lolito.png',
    is_new: false,
  },
  {
    id: 4,
    code: 'SF-004',
    name: 'Respira',
    material: 'Outdoor bar table and stool',
    origin_price: 5000000,
    sales: 0,
    image_url: '/respira.png',
    is_new: true, // Gắn mác New
  },
  {
    id: 5,
    code: 'LM-005',
    name: 'Grifo',
    material: 'Night lamp',
    origin_price: 1500000,
    sales: 0,
    image_url: '/grifo.png',
    is_new: false,
  },
  {
    id: 6,
    code: 'CH-001',
    name: 'Syltherine',
    material: 'Stylish cafe chair',
    origin_price: 3500000,
    sales: 30, // Giảm 30%
    image_url: '/syltherine.png', // Trung nhớ chuẩn bị sẵn vài ảnh trong folder public nhé
    is_new: false,
  },
  {
    id: 7,
    code: 'CH-002',
    name: 'Leviosa',
    material: 'Thép chống gỉ & Vải nhung',
    origin_price: 2500000,
    sales: 0, // Không giảm giá
    image_url: '/leviosa.png',
    is_new: false,
  },
  {
    id: 8,
    code: 'SF-003',
    name: 'Lolito',
    material: 'Luxury big sofa',
    origin_price: 14000000,
    sales: 50, // Giảm 50%
    image_url: '/lolito.png',
    is_new: false,
  },
  {
    id: 9,
    code: 'SF-004',
    name: 'Respira',
    material: 'Outdoor bar table and stool',
    origin_price: 5000000,
    sales: 0,
    image_url: '/respira.png',
    is_new: true, // Gắn mác New
  },
  {
    id: 10,
    code: 'LM-005',
    name: 'Grifo',
    material: 'Night lamp',
    origin_price: 1500000,
    sales: 0,
    image_url: '/grifo.png',
    is_new: false,
  },
]

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturesBar />
      <FeatureCollections />
      {/* TRUYỀN MOCK DATA VÀO PRODUCT LIST */}

      <ProductList products={mockProducts} title="Comfort Seating" />
      <ProductList products={mockProducts} title="Comfort Seating" />
      <ProductList products={mockProducts} title="Comfort Seating" />
      <RoomInspiration />
      <Tips />
      <ShareSetup />
    </main>
  )
}

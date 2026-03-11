// src/types/index.ts

export interface ProductImage {
  id: number
  ref_id: number
  image_url: string // Đổi từ url thành image_url để khớp JSON
  order: number
  type: string
}

export interface Product {
  id: number
  code: string
  name: string
  description?: string
  origin_price: string | number
  quantity?: number
  currency?: string
  sales?: number
  material?: string
  is_new?: boolean
  image_url?: string // Ảnh fallback
  rate?: string | number // Thêm trường này để hết lỗi Property 'rate'
  images?: ProductImage[] // Mảng ảnh Gallery
  category?: any
}

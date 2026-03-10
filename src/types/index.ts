export interface Product {
  id: number
  code: string
  name: string
  material?: string // Tương ứng cột material trong DB
  origin_price: number // Tương ứng cột origin_price
  sales?: number // Phần trăm giảm giá hoặc giá đã giảm
  image_url: string
  is_new?: boolean
}

import { Category } from './category'
import { Image } from './image'

export interface Product {
  id: number
  code: string
  name: string
  description: string | null
  origin_price: number
  quantity: number
  currency: string
  sales: number
  real_price: number
  warranty: string | null
  size: string | null
  store: number | null
  material: string | null
  public_id: string | null
  rate: number
  category: Category | null
  images: Image[]
  
  // Optional/Computed fields for frontend if needed
  is_new?: boolean
  image_url?: string // Typically used as a fallback or main thumbnail
}

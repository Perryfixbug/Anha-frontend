import { Product } from './product'

export interface Category {
  id: string
  name: string
  slug: string
  display: boolean
  products?: Product[]
  room_type?: string
  thumbnail_url?: string
}

export interface DropdownCategory {
  [key: string]: { name: string; slug: string }[]
}

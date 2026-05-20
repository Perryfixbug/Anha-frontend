import { Product } from './product'

export interface Category {
  id: string
  name: string
  slug?: string
  display: boolean
  thumbnail_url?: string | null
  products?: Product[]
  room_type?: string
}

export interface DropdownCategory {
  [key: string]: {
    name: string
    slug?: string
    thumbnail_url?: string | null
  }[]
}

import { Product } from './product'

export interface Category {
  id: string
  name: string
  display: boolean
  products?: Product[]
  room_type?: string
}

export interface DropdownCategory {
  [key: string]: { name: string }[]
}

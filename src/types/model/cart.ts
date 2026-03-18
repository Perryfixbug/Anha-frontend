import { Product } from './product'

export interface CartItem {
  id: string
  product: Product
  quantity: number
  price: number
}

export interface Cart {
  id: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
}

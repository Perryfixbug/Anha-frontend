import { Product } from './product'

export interface CartItem {
  id: string
  public_id: string
  product: Product
  quantity: number
}

export interface Cart {
  id: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
}

export interface GuestCartItem {
  product: Product
  quantity: number
}

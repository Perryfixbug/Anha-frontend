import { Product } from './product'
import { Room } from './room'

export enum CartItemType {
  PRODUCT = 'PRODUCT',
  ROOMSET = 'ROOMSET',
}

export interface CartItem {
  id: string
  public_id: string
  product?: Product
  roomset?: Room
  quantity: number
  type: CartItemType
}

export interface Cart {
  id: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
}

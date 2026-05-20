import { Product } from './product'
import { RoomSet } from './roomset'

export enum CartItemType {
  PRODUCT = 'PRODUCT',
  ROOMSET = 'ROOMSET',
}

export interface CartItem {
  id: string
  public_id: string
  product?: Product
  roomset?: RoomSet
  quantity: number
  type: CartItemType
}

export interface Cart {
  id: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
}

export interface GuestCartItem {
  id: string
  product?: Product
  roomset?: RoomSet
  quantity: number
  type: CartItemType
}

import { User, Address } from './user'
import { Product } from './product'
import { RoomSet } from './roomset'

export enum OrderProductType {
  PRODUCT = 'PRODUCT',
  ROOMSET = 'ROOMSET',
}

export interface OrderProduct {
  id: string
  product?: Product
  roomset?: RoomSet
  quantity: number
  origin_price: number
  sales: number
  type: OrderProductType
}

export interface Order {
  id: string
  code: string
  public_id: string
  user: User
  totalAmount: number
  status: string
  items: OrderProduct[]
  createdAt: Date
  payment_method: string
  payment_status: string
  payment_transaction_id: string
  paid_at: Date
  tax_rate: number
  note: string
  deliveryTo: Address
  deliveryFee: number
  estimate_ship_date: Date
}

export interface CreateOrder {
  items: {
    roomset_id?: string
    product_id?: string
    quantity: number
  }[]
  note?: string
  tax_rate?: number
  deliveryFee?: number
}

import { User } from './user'
import { Product } from './product'
import { Address } from './user'

export interface OrderProduct {
  id: string
  product: Product
  quantity: number
  origin_price: number
  sales: number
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
    product_id: string
    quantity: number
  }[]
  note?: string
  tax_rate?: number
}

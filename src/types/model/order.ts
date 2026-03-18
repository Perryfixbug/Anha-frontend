import { User } from './user'
import { Product } from './product'

export interface OrderProduct {
  id: string
  product: Product
  quantity: number
  price: number
}

export interface Order {
  id: string
  user: User
  totalAmount: number
  status: string
  items: OrderProduct[]
  createdAt: string
}

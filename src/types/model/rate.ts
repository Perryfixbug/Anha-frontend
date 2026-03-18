import { User } from './user'
import { Product } from './product'

export interface Rate {
  id: string
  user: User
  product: Product
  value: number
  createdAt: string
  updatedAt: string
}

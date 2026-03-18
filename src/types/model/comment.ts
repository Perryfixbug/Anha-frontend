import { User } from './user'
import { Product } from './product'

export interface Comment {
  id: string
  user: User
  content: string
  type: string
  refId: string | null
  product?: Product | null
  createdAt: string
  updatedAt: string
}

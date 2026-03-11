import { Product } from 'types'

export interface Category {
  id: string
  name: string
  display: boolean
  products: Product[]
}

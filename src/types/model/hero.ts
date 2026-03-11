import { Product } from 'types'

export interface Hero {
  id: number
  product_id: number
  product?: Product
  order: number
  display: boolean
  image_url: string | null
  type: string
}

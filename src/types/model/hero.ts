import { Product } from './product'

export enum HeroType {
  CAROUSEL = 'carousel',
  AD = 'ad',
}

export interface Hero {
  id: string
  product_id: string
  product?: Product
  order: number
  display: boolean
  image_url: string | null
  type: HeroType
}

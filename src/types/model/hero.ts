import { Product } from 'types'

export enum HeroType {
  CAROUSEL = 'carousel',
  AD = 'ad',
}

export interface Hero {
  id: number
  product_id: number
  product?: Product
  order: number
  display: boolean
  image_url: string | null
  type: HeroType
}

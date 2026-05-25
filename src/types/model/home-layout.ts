import { Product } from './product'

export type HomeSectionKey =
  | 'features'
  | 'collections'
  | 'products'
  | 'inspiration'
  | 'tips'
  | 'share'

export type HomeProductSource =
  | 'selected_categories'
  | 'all'
  | 'under_10m'
  | 'room_type'
  | 'best_selling'

export type HomeProductSort =
  | 'default'
  | 'best_selling'
  | 'price_asc'
  | 'price_desc'
  | 'discount_desc'
  | 'rating_desc'
  | 'name_asc'

export interface HomeLayoutSection {
  key: HomeSectionKey
  label: string
  visible: boolean
  order: number
}

export interface HomeProductGroup {
  id: string
  title: string
  product_ids: string[]
  product_items?: Product[]
  order: number
}

export interface HomeLayoutConfig {
  id: string
  key: string
  product_title: string
  product_categories: string[]
  product_ids: string[]
  product_items?: Product[]
  product_groups?: HomeProductGroup[]
  product_source: HomeProductSource
  product_room_type: string | null
  product_sort: HomeProductSort
  sections: HomeLayoutSection[]
}

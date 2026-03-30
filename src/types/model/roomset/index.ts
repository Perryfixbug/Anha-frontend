import { Product } from '../product'
import { Image } from '../image'
import { RoomType } from './enum'

export { RoomType } from './enum'

export interface RoomSetProduct {
  room_id: string
  product_id: string
  quantity: number
  product: Product
}

export interface RoomSet {
  id: string
  code: string
  public_id: string
  name: string
  description: string | null
  room_type: RoomType
  origin_price: number
  currency: string
  room_discount: number
  rate: number
  store: number
  available: boolean
  products?: RoomSetProduct[]
  images?: Image[]
}

// Backward compatibility aliases
export type Room = RoomSet
export type RoomProduct = RoomSetProduct

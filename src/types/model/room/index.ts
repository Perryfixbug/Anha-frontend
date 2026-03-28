import { Product } from '../product'
import { Image } from '../image'
import { RoomType } from './enum'

export { RoomType } from './enum'

export interface RoomProduct {
  room_id: string
  product_id: string
  quantity: number
  product: Product
}

export interface Room {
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
  products?: RoomProduct[]
  images?: Image[]
}

import { Product } from '../product'
import { RoomType } from './enum'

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
  products?: Product[]
}

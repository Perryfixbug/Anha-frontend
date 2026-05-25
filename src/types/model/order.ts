import { User, Address } from './user'
import { Product } from './product'
import { RoomSet } from './roomset'

export enum OrderProductType {
  PRODUCT = 'PRODUCT',
  ROOMSET = 'ROOMSET',
}

export interface OrderProduct {
  id: string
  product?: Product
  roomset?: RoomSet
  quantity: number
  origin_price: number
  sales: number
  type: OrderProductType
}

export interface Order {
  id: string
  code: string
  public_id: string
  user: User
  totalAmount: number
  status: string
  items: OrderProduct[]
  createdAt: Date
  payment_method: string
  payment_status: string
  payment_transaction_id: string
  paid_at: Date
  tax_rate: number
  note: string
  voucher_code?: string | null
  voucher_discount_amount?: number
  deliveryTo: Address
  deliveryFee: number
  estimate_ship_date: Date
  shipping?: Shipping | null
}

export interface Shipping {
  id: string
  fee: number
  distance_km?: number | null
  receiver_name?: string | null
  receiver_phone?: string | null
  city?: string | null
  district?: string | null
  ward?: string | null
  specific?: string | null
  province_id?: number | null
  district_id?: number | null
  ward_code?: string | null
  estimate_ship_date?: Date | string | null
  createdAt?: Date | string
  updatedAt?: Date | string
}

export interface CreateOrder {
  items: {
    roomset_id?: string
    product_id?: string
    quantity: number
  }[]
  note?: string
  tax_rate?: number
  voucher_code?: string
  deliveryFee?: number
  deliveryTo?: Address
  deliveryDistanceKm?: number
}

export type OrderWebhookEventStatus = 'done' | 'active' | 'upcoming' | 'failed'

export interface OrderWebhookEvent {
  key: string
  label: string
  description: string
  status: OrderWebhookEventStatus
  occurredAt: Date | string | null
}

export interface OrderWebhook {
  order_public_id: string
  order_code: string
  current_status: string
  payment_status: string
  estimated_delivery_at: Date | string | null
  events: OrderWebhookEvent[]
}

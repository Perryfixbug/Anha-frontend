import { User } from './user'

export type ResellRequestType = 'resell' | 'trade_in'
export type ResellRequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'customer_accepted'
  | 'customer_declined'
  | 'completed'

export interface ResellRequest {
  id: string
  code: string
  type: ResellRequestType
  status: ResellRequestStatus
  user?: User
  customer_name: string
  customer_email: string
  customer_phone: string
  pickup_address_text: string
  product_code: string
  product_name: string
  furniture_type?: string
  item_details?: string
  front_photo_url: string
  back_photo_url: string
  left_photo_url: string
  right_photo_url: string
  admin_price?: number | null
  pickup_shipping_fee?: number
  pickup_distance_km?: number | null
  estimate_pickup_at?: string | null
  pickup_status?: string | null
  customer_decision_at?: string | null
  offer_sent_at?: string | null
  customer_decision_note?: string | null
  admin_price_label?: string | null
  admin_note?: string | null
  email_subject?: string | null
  email_message?: string | null
  createdAt: string
  updatedAt: string
}

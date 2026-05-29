export enum ROLE {
  ADMIN = 'admin',
  MANAGER = 'manager',
  USER = 'user',
}

export interface Address {
  id: string
  name: string
  phone: string
  city: string
  district?: string
  ward: string
  street: string
  specific?: string
  is_default: boolean
  province_id?: number | null
  district_id?: number | null
  ward_code?: string | null
  lat?: number | null
  lng?: number | null
  distance_km?: number | null
}

export interface User {
  id: string
  public_id: string
  name: string
  birth_date: Date | string | null
  email: string
  active_at: Date | string | null
  phone: string | null
  addresses: Address[]
  role: ROLE
  last_login: string | null
  login_fails: number
  block_until: Date | string | null
  avatar_url: string | null
  background_url: string | null
  receive_broadcast: boolean
  receive_order_status_email?: boolean
  receive_voucher_news?: boolean
  auth_provider?: 'local' | 'google'
  createdAt: Date | string
  updatedAt: Date | string

  // Optional/Computed fields used in UI (some might be from previous schema versions)
  avatar?: string
  title?: string
  department?: string
  status?: string
}

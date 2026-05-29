export type ShipmentSource = 'order' | 'resell'

export interface AdminShipment {
  id: string
  source: ShipmentSource
  code: string
  public_id: string
  createdAt: string
  status: string
  receiver_name?: string | null
  receiver_phone?: string | null
  address?: string | null
  fee: number
  distance_km?: number | null
  estimate_ship_date?: string | null
  province_id?: number | null
  district_id?: number | null
  ward_code?: string | null
  product_name?: string | null
  type_label?: string | null
}

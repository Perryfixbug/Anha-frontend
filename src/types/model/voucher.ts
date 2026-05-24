export enum VoucherDiscountType {
  PERCENT = 'percent',
  AMOUNT = 'amount',
}

export interface Voucher {
  id: string
  code: string
  name?: string | null
  discount_type: VoucherDiscountType
  discount_value: number
  min_order_amount: number
  max_discount_amount?: number | null
  usage_limit: number
  used_count: number
  active: boolean
  starts_at?: Date | string | null
  ends_at?: Date | string | null
  createdAt?: Date | string
  updatedAt?: Date | string
}

export interface VoucherQuery {
  page?: number
  limit?: number
  search?: string
}

export interface ValidateVoucherPayload {
  code: string
  subtotal: number
}

export interface ValidateVoucherResponse {
  voucher: Voucher
  code: string
  discountAmount: number
  subtotal: number
}

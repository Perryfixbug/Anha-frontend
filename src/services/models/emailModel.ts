import client from '@/services/request/client'
import { RequestError } from '@/types/request'

export interface BroadcastEmailPayload {
  subject: string
  title: string
  message: string
  preheader?: string
  campaignType?: 'voucher' | 'product' | 'announcement'
  voucherCode?: string
  productName?: string
  productUrl?: string
  imageUrl?: string
  ctaLabel?: string
  ctaUrl?: string
  testEmail?: string
}

export interface BroadcastEmailResponse {
  queued: number
  mode: 'test' | 'broadcast'
}

export const emailModel = {
  broadcast(
    payload: BroadcastEmailPayload,
  ): Promise<[BroadcastEmailResponse | undefined, RequestError | undefined]> {
    return client.post('/emails/broadcast', payload)
  },
}

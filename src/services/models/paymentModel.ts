import client from '@/services/request/client'
import { RequestError } from '@/types/request'

export const paymentModel = {
  create(
    orderPublicId: string,
  ): Promise<[string | undefined, RequestError | undefined]> {
    return client.post(`/payment/${orderPublicId}`)
  },
}

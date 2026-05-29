import { ResellRequest } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'
import Model from '../request/model'

class ResellRequestModel extends Model<ResellRequest> {
  protected readonly url = '/resell-requests'

  getAll = (params?: unknown) => {
    return client.get(`${this.url}/admin/all`, params)
  }

  createWithFiles(
    data: FormData,
  ): Promise<[ResellRequest | undefined, RequestError | undefined]> {
    return client.post(this.url, data)
  }

  getMine(): Promise<[ResellRequest[] | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/me`)
  }

  getPickupEstimate(
    id: string,
  ): Promise<
    [
      (
        | { shipping_fee: number; estimate_pickup_at: string | Date | null }
        | undefined
      ),
      RequestError | undefined,
    ]
  > {
    return client.get(`${this.url}/admin/${id}/pickup-estimate`)
  }

  review(
    id: string,
    payload: Record<string, unknown>,
  ): Promise<[ResellRequest | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/review`, payload)
  }

  decide(
    id: string,
    payload: { decision: 'accept' | 'decline'; note?: string },
  ): Promise<[ResellRequest | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/decision`, payload)
  }

  updatePickupStatus(
    id: string,
    status: string,
  ): Promise<[ResellRequest | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/admin/${id}/pickup-status`, { status })
  }
}

export const resellRequestModel = new ResellRequestModel()

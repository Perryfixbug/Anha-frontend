import { Order, OrderWebhook } from '@/types'
import { RequestError } from '@/types/request'
import client from '@/services/request/client'
import Model from '../request/model'

class OrderModel extends Model<Order> {
  protected readonly url = '/orders'

  getMyOrders = (): Promise<
    [Order[] | undefined, RequestError | undefined]
  > => {
    return client.get(`${this.url}/user/me`)
  }

  getWebhook = (
    publicId: string,
  ): Promise<[OrderWebhook | undefined, RequestError | undefined]> => {
    return client.get(`${this.url}/${publicId}/webhook`)
  }
}

export const orderModel = new OrderModel()

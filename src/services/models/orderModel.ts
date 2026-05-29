import { CreateOrder, Order, OrderWebhook, AdminShipment } from '@/types'
import { PaginationData, RequestError, UpdateParams } from '@/types/request'
import client from '@/services/request/client'
import Model from '../request/model'

class OrderModel extends Model<Order> {
  protected readonly url = '/orders'

  getAll = (
    params?: unknown,
  ): Promise<[PaginationData<Order> | undefined, RequestError | undefined]> => {
    return client.get(`${this.url}/all`, params)
  }

  getAllShipments = (
    params?: unknown,
  ): Promise<
    [PaginationData<AdminShipment> | undefined, RequestError | undefined]
  > => {
    return client.get(`${this.url}/shipments/all`, params)
  }

  getStats = (): Promise<
    [
      (
        | {
            completed: number
            missingShipments: number
            revenue: number
            shipping: number
            shippingDistance: number
            shippingFee: number
            shipments: number
            total: number
          }
        | undefined
      ),
      RequestError | undefined,
    ]
  > => {
    return client.get(`${this.url}/stats`)
  }

  getShipmentStats = (): Promise<
    [
      (
        | {
            completed: number
            missingShipments: number
            revenue: number
            shipping: number
            shippingDistance: number
            shippingFee: number
            shipments: number
            total: number
          }
        | undefined
      ),
      RequestError | undefined,
    ]
  > => {
    return client.get(`${this.url}/shipment-stats`)
  }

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

  createOrder = (
    data: CreateOrder,
  ): Promise<[Order | undefined, RequestError | undefined]> => {
    return client.post(this.url, data)
  }

  update = (
    data: UpdateParams<Order>,
    publicId?: string,
  ): Promise<[Order | undefined, RequestError | undefined]> => {
    return client.put(`${this.url}/${publicId}`, data)
  }
}

export const orderModel = new OrderModel()

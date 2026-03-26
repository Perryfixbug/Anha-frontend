import { RequestError } from '@/types'
import Model from '../request/model'
import client from '../request/client'

class PaymentModel extends Model<any> {
  protected readonly url = '/payment'

  create = (publicOrderId: any): Promise<[any, RequestError | undefined]> => {
    return client.post(`${this.url}/${publicOrderId || ''}`)
  }
}

export const paymentModel = new PaymentModel()

import Model from '../request/model'

class OrderModel extends Model<any> {
  protected readonly url = '/orders'
}

export const orderModel = new OrderModel()

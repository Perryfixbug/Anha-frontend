import { Cart, CartItem, RequestError } from '@/types'
import Model from '../request/model'
import client from '../request/client'

type AddCartItemPayload = {
  productId?: string
  roomsetId?: string
  quantity: number
}

export class CartModel extends Model<Cart> {
  protected readonly url = '/cart'

  getCart(): Promise<[Cart, RequestError | undefined]> {
    return client.get(this.url)
  }

  addItem(
    data: AddCartItemPayload,
  ): Promise<[CartItem, RequestError | undefined]> {
    return client.post(`${this.url}/items`, data)
  }

  updateItem(
    publicItemId: string,
    quantity: number,
  ): Promise<[CartItem, RequestError | undefined]> {
    return client.put(`${this.url}/items/${publicItemId}`, { quantity })
  }

  deleteItem(publicItemId: string): Promise<[void, RequestError | undefined]> {
    return client.delete(`${this.url}/items/${publicItemId}`)
  }

  deleteMany = (
    ids: string[],
  ): Promise<[undefined, RequestError | undefined]> => {
    const query = ids.join(',')
    return client.delete(`${this.url}/items/?ids=${query}`)
  }

  clearCart(): Promise<[void, RequestError | undefined]> {
    return client.delete(this.url)
  }
}

export const cartModel = new CartModel()

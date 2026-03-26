import { Product } from '@/types'
import { RequestError, UpdateParams } from '@/types/request'
import client from '@/services/request/client'
import Model from '../request/model'

class ProductModel extends Model<Product> {
  protected readonly url = '/products'

  update = (
    data: UpdateParams<Product>,
    id?: string,
  ): Promise<[Product | undefined, RequestError | undefined]> => {
    return client.put(`${this.url}${id ? `/${id}` : ''}`, data)
  }

  updateWithFiles = (
    data: FormData,
    id?: string,
  ): Promise<[Product | undefined, RequestError | undefined]> => {
    return client.put(`${this.url}${id ? `/${id}` : ''}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }
}

export const productModel = new ProductModel()

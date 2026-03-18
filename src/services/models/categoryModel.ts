import { Category, RequestError } from '@/types'
import Model from '../request/model'
import client from '../request/client'

class CategoryModel extends Model<Category> {
  protected readonly url = '/categories'

  getAllNoPaginate = (
    params?: any,
  ): Promise<[Category[] | undefined, RequestError | undefined]> => {
    if (params.categories?.length) {
      params.categories = params.categories.join(',')
    }
    return client.get(`${this.url}/all`, params)
  }
}

export const categoryModel = new CategoryModel()

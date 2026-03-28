import { Category, DropdownCategory, RequestError } from '@/types'
import Model from '../request/model'
import client from '../request/client'

class CategoryModel extends Model<Category> {
  protected readonly url = '/categories'

  findAll = (
    params?: any,
  ): Promise<[Category[] | undefined, RequestError | undefined]> => {
    if (params?.categories?.length) {
      params.categories = params.categories.join(',')
    }
    return client.get(this.url, params)
  }

  getAllNoPaginate = (
    params?: any,
  ): Promise<[Category[] | undefined, RequestError | undefined]> => {
    if (params?.categories?.length) {
      params.categories = params.categories.join(',')
    }
    return client.get(`${this.url}/all`, params)
  }

  getDropdownCategories = (): Promise<
    [DropdownCategory | undefined, RequestError | undefined]
  > => {
    return client.get(`${this.url}/dropdown`)
  }
}

export const categoryModel = new CategoryModel()

import { Category } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'

class CategoryModel {
  protected readonly url = '/categories'

  /**
   * Lấy danh sách danh mục
   */
  getAll(params?: any): Promise<[Category[] | undefined, RequestError | undefined]> {
    return client.get(this.url, params)
  }

  /**
   * Lấy chi tiết một danh mục
   */
  getOne(id: number | string): Promise<[Category | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/${id}`)
  }

  /**
   * Tạo mới danh mục
   */
  create(data: Partial<Category>): Promise<[Category | undefined, RequestError | undefined]> {
    return client.post(this.url, data)
  }
}

export const categoryModel = new CategoryModel()

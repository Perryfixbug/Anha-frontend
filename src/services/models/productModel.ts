import { Product } from '@/types'
import { PaginatedResult, RequestError } from '@/types/request'
import client from '../request/client'

export interface ProductQuery {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  order?: 'ASC' | 'DESC'
  categoryId?: string
  minPrice?: number
  maxPrice?: number
}

class ProductModel {
  protected readonly url = '/products'

  /**
   * Lấy danh sách sản phẩm (có phân trang, search, filter)
   */
  getAll(
    query?: ProductQuery,
  ): Promise<[PaginatedResult<Product> | undefined, RequestError | undefined]> {
    return client.get(this.url, query)
  }

  /**
   * Lấy chi tiết một sản phẩm theo ID
   */
  getOne(
    id: number | string,
  ): Promise<[Product | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/${id}`)
  }

  /**
   * Tạo mới sản phẩm (hỗ trợ cả JSON và Multipart/form-data cho upload ảnh)
   */
  create(
    data: any, // Có thể là CreateProductDto hoặc FormData chứa file
  ): Promise<[Product | undefined, RequestError | undefined]> {
    // Nếu data là FormData (có chứa file), axios sẽ tự động set Content-Type là multipart/form-data
    return client.post(this.url, data)
  }

  /**
   * Cập nhật thông tin sản phẩm
   */
  update(
    id: number | string,
    data: any,
  ): Promise<[Product | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}`, data)
  }

  /**
   * Xóa sản phẩm
   */
  delete(
    id: number | string,
  ): Promise<[void | undefined, RequestError | undefined]> {
    return client.delete(`${this.url}/${id}`)
  }
}

export const productModel = new ProductModel()

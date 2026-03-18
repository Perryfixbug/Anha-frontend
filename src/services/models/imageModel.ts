import { Image, ImageType } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'

class ImageModel {
  protected readonly url = '/images'

  /**
   * Lấy danh sách ảnh theo ID sản phẩm
   */
  getByProduct(
    productId: number | string,
  ): Promise<[Image[] | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/product/${productId}`)
  }

  /**
   * Lấy chi tiết một ảnh
   */
  getOne(
    id: number | string,
  ): Promise<[Image | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/${id}`)
  }

  /**
   * Lưu thông tin ảnh vào database
   */
  create(
    data: Partial<Image>,
  ): Promise<[Image | undefined, RequestError | undefined]> {
    return client.post(this.url, data)
  }

  /**
   * Cập nhật thông tin ảnh
   */
  update(
    id: number | string,
    data: Partial<Image>,
  ): Promise<[Image | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}`, data)
  }

  /**
   * Upload ảnh lên Cloudinary thông qua Backend
   */
  uploadCloudinary(
    files: File[],
    type: ImageType = ImageType.PRODUCT
  ): Promise<[{ url: string, public_id: string }[] | undefined, RequestError | undefined]> {
    const formData = new FormData()
    files.forEach(file => formData.append('images', file))
    return client.post(`${this.url}/cloudinary/upload`, formData, {
      params: { type }
    })
  }

  /**
   * Xóa danh sách ảnh trên Cloudinary
   */
  deleteCloudinary(
    publicIds: string[]
  ): Promise<[void | undefined, RequestError | undefined]> {
    return client.post(`${this.url}/cloudinary/bulk-delete`, { publicIds })
  }

  /**
   * Xóa bản ghi ảnh khỏi Database
   */
  delete(
    id: number | string,
  ): Promise<[void | undefined, RequestError | undefined]> {
    return client.delete(`${this.url}/${id}`)
  }
}

export const imageModel = new ImageModel()

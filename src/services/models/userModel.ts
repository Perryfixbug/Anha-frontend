import { User, ROLE } from '@/types'
import { PaginatedResult, RequestError } from '@/types/request'
import client from '../request/client'

class UserModel {
  protected readonly url = '/users'

  /**
   * Lấy danh sách người dùng (có phân trang)
   */
  getAll(
    query?: any,
  ): Promise<[PaginatedResult<User> | undefined, RequestError | undefined]> {
    return client.get(this.url, query)
  }

  /**
   * Lấy chi tiết người dùng theo ID
   */
  getOne(
    id: string,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/${id}`)
  }

  /**
   * Tạo mới người dùng (Chỉ ADMIN)
   */
  create(
    data: any,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.post(this.url, data)
  }

  /**
   * Cập nhật thông tin người dùng
   */
  update(
    data: any,
    id: string,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}`, data)
  }

  /**
   * Xóa người dùng
   */
  delete(
    id: string,
  ): Promise<[void | undefined, RequestError | undefined]> {
    return client.delete(`${this.url}/${id}`)
  }

  /**
   * Khóa người dùng
   */
  ban(
    id: string,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/ban`)
  }

  /**
   * Mở khóa người dùng
   */
  unban(
    id: string,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/unban`)
  }

  /**
   * Thay đổi quyền người dùng
   */
  changeRole(
    id: string,
    role: ROLE,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/role`, { role })
  }
}

export const userModel = new UserModel()

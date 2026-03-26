import { User, ROLE } from '@/types'
import { PaginationData, RequestError } from '@/types/request'
import client from '../request/client'
import Model from '../request/model'

class UserModel extends Model<User> {
  protected readonly url = '/users'
  findAll(params?: {}): Promise<
    [PaginationData<User> | undefined, RequestError | undefined]
  > {
    return client.get(this.url, { params })
  }
  // Khóa người dùng
  ban(id: string): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/ban`)
  }

  // Mở khóa người dùng
  unban(id: string): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/unban`)
  }

  // Thay đổi quyền người dùng
  changeRole(
    id: string,
    role: ROLE,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}/role`, { role })
  }
}

export const userModel = new UserModel()

import { User, ROLE } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'
import Model from '../request/model'

class UserModel extends Model<User> {
  protected readonly url = '/users'

  getMyAddresses() {
    return client.get(`${this.url}/me/addresses`)
  }

  createMyAddress(payload: Record<string, unknown>) {
    return client.post(`${this.url}/me/addresses`, payload)
  }

  updateMyAddress(addressId: string, payload: Record<string, unknown>) {
    return client.put(`${this.url}/me/addresses/${addressId}`, payload)
  }

  deleteMyAddress(addressId: string) {
    return client.delete(`${this.url}/me/addresses/${addressId}`)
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

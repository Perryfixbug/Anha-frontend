import { User, ROLE } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'

class UserModel {
  protected readonly url = '/users'

  getAll(params?: any): Promise<[any | undefined, RequestError | undefined]> {
    return client.get(this.url, params)
  }

  create(
    data: Partial<User>,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.post(this.url, data)
  }

  update(
    data: Partial<User>,
    id: string,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}`, data)
  }

  delete(id: string): Promise<[undefined, RequestError | undefined]> {
    return client.delete(`${this.url}/${id}`)
  }

  // Khóa người dùng
  updateMyAvatar(
    file: File,
  ): Promise<[User | undefined, RequestError | undefined]> {
    const formData = new FormData()
    formData.append('image', file)

    return client.put(`${this.url}/me/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  updateMyBackground(
    file: File,
  ): Promise<[User | undefined, RequestError | undefined]> {
    const formData = new FormData()
    formData.append('image', file)

    return client.put(`${this.url}/me/background`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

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

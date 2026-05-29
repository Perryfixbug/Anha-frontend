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

  updateBroadcastPreference(
    receive_broadcast: boolean,
  ): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/me/broadcast`, { receive_broadcast })
  }

  updateNotificationPreferences(payload: {
    receive_broadcast?: boolean
    receive_order_status_email?: boolean
    receive_voucher_news?: boolean
  }): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/me/notifications`, payload)
  }

  changeMyPassword(payload: {
    current_password: string
    new_password: string
  }): Promise<[User | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/me/password`, payload)
  }

  deleteMyAccount(): Promise<
    [{ message: string } | undefined, RequestError | undefined]
  > {
    return client.delete(`${this.url}/me`)
  }
}

export const userModel = new UserModel()

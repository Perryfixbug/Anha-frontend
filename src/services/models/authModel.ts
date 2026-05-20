import { RequestError } from '@/types/request'
import { User } from '@/types'
import client from '../request/client'

class AuthModel {
  protected readonly url = '/auth'

  login(
    email: string,
    password: string,
  ): Promise<
    [{ access_token: string } | undefined | null, RequestError | undefined]
  > {
    return client.post(`${this.url}/login`, { email, password })
  }

  register(
    name: string,
    email: string,
    password: string,
  ): Promise<
    [{ access_token: string } | undefined | null, RequestError | undefined]
  > {
    return client.post(`${this.url}/register`, { name, email, password })
  }

  checkEmail(
    email: string,
  ): Promise<
    [{ exists: boolean } | undefined | null, RequestError | undefined]
  > {
    return client.post(`${this.url}/check-email`, { email })
  }

  refresh(): Promise<
    [{ access_token: string } | undefined | null, RequestError | undefined]
  > {
    return client.get(`${this.url}/refresh`)
  }

  getProfile(): Promise<[User | undefined | null, RequestError | undefined]> {
    return client.get(`${this.url}/profile`)
  }

  forgotPassword(
    email: string,
  ): Promise<[undefined | null, RequestError | undefined]> {
    return client.post(`${this.url}/forgot-password`, { email })
  }

  resetPassword(
    token: string,
    email: string,
    new_password: string,
  ): Promise<[undefined | null, RequestError | undefined]> {
    return client.post(`${this.url}/reset-password`, {
      token,
      email,
      new_password,
    })
  }

  logout(): Promise<[undefined | null, RequestError | undefined]> {
    return client.delete(`${this.url}/logout`)
  }
}

export const authModel = new AuthModel()

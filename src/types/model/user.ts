export enum Role {
  STANDARD = 'standard',
  PREMIUM = 'premium',
  ADMIN = 'admin',
}

export interface User {
  id: string
  public_id: string
  name: string
  birth_date: Date
  email: string
  active_at: boolean
  phone: string
  password: string
  role: Role
  last_login: string
  login_fails: number
  block_time: Date
  avatar_url: string
  background_url: string
  createdAt: Date
  updatedAt: Date
}

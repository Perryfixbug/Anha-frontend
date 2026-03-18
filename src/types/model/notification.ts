import { User } from './user'

export interface Notification {
  id: string
  fromUser: User | null
  toUser: User | null
  content: string
  type: string | null
  link: string | null
  read: boolean
  createdAt: string
}

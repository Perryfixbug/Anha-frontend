import { Product } from './product'

export enum RoomType {
  LIVING_ROOM = 'living_room',
  BEDROOM = 'bedroom',
  KITCHEN = 'kitchen',
  BATHROOM = 'bathroom',
  DINING_ROOM = 'dining_room',
  HOME_OFFICE = 'home_office',
  OUTDOOR = 'outdoor',
}

export interface Category {
  id: string
  name: string
  display: boolean
  products?: Product[]
  room_type?: string
}

export interface DropdownCategory {
  [key: string]: { name: string }[];
}


export interface Category {
  id: string
  name: string
  slug: string
  display: boolean
  products?: any[]
  room_type?: string
  thumbnail_url?: string
}

export interface DropdownCategory {
  [key: string]: { name: string; slug: string }[]
}

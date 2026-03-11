export interface Product {
  id: number
  name?: string
  origin_price?: string // Khớp với "12900000.00" trong JSON
  material?: string
  short_description?: string
  image_url?: string
}

export interface Hero {
  id: number
  product_id: number
  product?: Product
  order: number
  display: boolean
  image_url: string | null
  type: string
}

interface ApiResponse {
  success: boolean
  message: string
  data: Hero[] // Mảng thực sự nằm ở đây
  statusCode: number
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const heroService = {
  getAll: async (params?: {
    limit?: number
    type?: string
  }): Promise<Hero[]> => {
    try {
      const url = new URL(`${API_URL}/heroes`)
      if (params?.limit)
        url.searchParams.append('limit', params.limit.toString())
      if (params?.type) url.searchParams.append('type', params.type)

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: { accept: '*/*' },
      })

      if (!response.ok) {
        throw new Error(`Lỗi gọi API: ${response.status}`)
      }

      // Ép kiểu ApiResponse để truy cập được vào result.data
      const result = (await response.json()) as ApiResponse

      // TRÍCH XUẤT MẢNG: Lấy mảng từ result.data để tránh lỗi .filter is not a function
      const heroesArray = result.data || []

      return heroesArray.filter((hero: Hero) => hero.display === true)
    } catch (error) {
      console.error('Lỗi trong heroService.getAll:', error)
      return []
    }
  },
}

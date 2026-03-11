import { Product } from '@/types'

// Cấu trúc Metadata phân trang từ Backend của bạn
interface PaginationMeta {
  total: number
  limit: string | number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

interface ApiResponse {
  success: boolean
  message: string
  meta: PaginationMeta
  data: Product[] // Trong JSON của bạn, data là mảng sản phẩm trực tiếp
  statusCode: number
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const productService = {
  getAll: async (params?: {
    page?: number
    limit?: number
    sortBy?: string
    order?: string
  }) => {
    try {
      const url = new URL(`${API_URL}/products`)

      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined)
            url.searchParams.append(key, value.toString())
        })
      }

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) throw new Error('Không thể lấy danh sách sản phẩm')

      const result = (await response.json()) as ApiResponse

      return {
        // Trỏ đúng vào result.data theo JSON thật
        products: result.data || [],
        meta: result.meta || null,
      }
    } catch (error) {
      console.error('Lỗi productService.getAll:', error)
      return { products: [], meta: null }
    }
  },
}

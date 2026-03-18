export type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export interface FilterParams {
  page?: number
  page_size?: number
  search?: string
  ordering?: string
  [key: string]: unknown
}

export interface PaginationData<T> {
  results: T[]
  count: number
  next?: string | null
  previous?: string | null
  current_page?: number
  page_size?: number
  total_pages?: number
}

export interface PaginatedResult<T> {
  items: T[]
  meta: {
    totalItems: number
    itemCount: number
    itemsPerPage: number
    totalPages: number
    currentPage: number
  }
}

export interface ApiResponse<T> {
  data?: T
  message?: string
  errors?: {
    [key: string]: string | string[]
  }
}

export interface RequestError {
  message?: string
  code?: string
  errors?: {
    [key: string]: string | string[]
  }
}

export type CreateParams<T> = Partial<T> | FormData
export type UpdateParams<T> = Partial<T> | FormData

export type LoadingStatus = "idle" | "pending" | "succeeded" | "failed"

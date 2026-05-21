import { PaginationData, PaginationMeta } from '@/types'

type NormalizePaginationOptions = {
  page?: number
  limit?: number
  message?: string
}

export const PUBLIC_PAGE_SIZE = 12

export const getTotalPages = (
  totalItems: number,
  pageSize = PUBLIC_PAGE_SIZE,
) => Math.max(1, Math.ceil(Number(totalItems || 0) / pageSize))

export const extractPaginationItems = <T>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[]
  if (!payload || typeof payload !== 'object') return []

  const data = payload as {
    data?: unknown
    items?: unknown
    results?: unknown
  }

  if (Array.isArray(data.items)) return data.items as T[]
  if (Array.isArray(data.data)) return data.data as T[]
  if (Array.isArray(data.results)) return data.results as T[]

  return []
}

export const normalizePaginationData = <T>(
  payload: unknown,
  options: NormalizePaginationOptions = {},
): PaginationData<T> => {
  const data = payload as any
  const items = extractPaginationItems<T>(payload)
  const page = Number(
    data?.meta?.page ?? data?.meta?.currentPage ?? options.page ?? 1,
  )
  const limit = Number(
    data?.meta?.limit ??
      data?.meta?.itemsPerPage ??
      options.limit ??
      items.length,
  )
  const total = Number(
    data?.meta?.total ?? data?.meta?.totalItems ?? data?.total ?? items.length,
  )
  const totalPages =
    Number(data?.meta?.totalPages) || getTotalPages(total, limit || 1)

  const meta: PaginationMeta = {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: data?.meta?.hasNextPage ?? page < Math.max(1, totalPages),
    hasPreviousPage: data?.meta?.hasPreviousPage ?? page > 1,
  }

  return {
    data: items,
    meta,
    success: data?.success ?? true,
    message: data?.message ?? options.message ?? '',
    statusCode: data?.statusCode ?? 200,
  }
}

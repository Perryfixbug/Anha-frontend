export const ADMIN_PAGE_SIZE = 10

export type NormalizedAdminPagination<T> = {
  items: T[]
  totalItems: number
  totalPages: number
  meta: Record<string, unknown>
}

export const getAdminTotalPages = (
  totalItems: number,
  pageSize = ADMIN_PAGE_SIZE,
) => Math.max(1, Math.ceil(Number(totalItems || 0) / pageSize))

export const extractAdminItems = <T>(payload: unknown): T[] => {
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

export const normalizeAdminPagination = <T>(
  payload: unknown,
  pageSize = ADMIN_PAGE_SIZE,
): NormalizedAdminPagination<T> => {
  const data = payload as any
  const items = extractAdminItems<T>(payload)

  const totalItems = Number(
    data?.meta?.total ?? data?.meta?.totalItems ?? data?.total ?? items.length,
  )
  const metaTotalPages = Number(data?.meta?.totalPages)

  return {
    items,
    totalItems,
    totalPages: Number.isFinite(metaTotalPages)
      ? Math.max(1, metaTotalPages)
      : getAdminTotalPages(totalItems, pageSize),
    meta: data?.meta || {},
  }
}

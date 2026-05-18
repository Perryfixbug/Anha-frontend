const RECENTLY_VIEWED_PRODUCTS_KEY = 'recentlyViewedProducts'
const RECENTLY_VIEWED_PRODUCTS_LIMIT = 12

export function saveRecentlyViewedProduct(publicId: string) {
  const normalizedPublicId = publicId.trim()
  if (!normalizedPublicId) return

  try {
    const data = localStorage.getItem(RECENTLY_VIEWED_PRODUCTS_KEY)
    const current = data ? (JSON.parse(data) as unknown) : []
    const productIds = Array.isArray(current)
      ? current.filter((id): id is string => typeof id === 'string')
      : []

    const nextProductIds = [
      normalizedPublicId,
      ...productIds.filter((id) => id !== normalizedPublicId),
    ].slice(0, RECENTLY_VIEWED_PRODUCTS_LIMIT)

    localStorage.setItem(
      RECENTLY_VIEWED_PRODUCTS_KEY,
      JSON.stringify(nextProductIds),
    )
  } catch {
    // Ignore storage errors so product detail pages still render normally.
  }
}

export function getRecentlyViewedProducts(): string[] {
  try {
    const data = localStorage.getItem(RECENTLY_VIEWED_PRODUCTS_KEY)
    const current = data ? (JSON.parse(data) as unknown) : []

    return Array.isArray(current)
      ? current.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

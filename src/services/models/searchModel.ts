import { articleModel } from '@/services/models/articleModel'
import { productModel } from '@/services/models/productModel'
import { roomSetModel } from '@/services/models/roomsetModel'
import { Article, Product, RoomSet } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export type SearchResultType = 'product' | 'room' | 'article'

export interface SearchResult {
  article?: Article
  description?: string | null
  href: string
  image?: string | null
  meta?: string | null
  price?: number | null
  product?: Product
  room?: RoomSet
  title: string
  type: SearchResultType
}

export interface SearchResults {
  articles: SearchResult[]
  products: SearchResult[]
  rooms: SearchResult[]
}

const EMPTY_RESULTS: SearchResults = {
  articles: [],
  products: [],
  rooms: [],
}

function getPaginatedItems<T>(payload: any): T[] {
  if (Array.isArray(payload)) return payload as T[]
  if (Array.isArray(payload?.data)) return payload.data as T[]
  if (Array.isArray(payload?.items)) return payload.items as T[]
  return []
}

function getProductImage(product: Product) {
  return optimizeCloudinaryUrl(
    product.image_url || product.images?.[0]?.image_url || null,
  )
}

function getRoomImage(room: RoomSet) {
  return optimizeCloudinaryUrl(room.images?.[0]?.image_url || null)
}

function getArticleHref(article: Article) {
  const prefix = article.type === 'tip' ? '/tips' : '/inspiration'
  return `${prefix}/${encodeURIComponent(article.slug)}`
}

export async function searchSite(query: string): Promise<SearchResults> {
  const keyword = query.trim()
  if (!keyword) return EMPTY_RESULTS

  const [productRes, roomRes, articleRes] = await Promise.all([
    productModel.getAll({ limit: 5, search: keyword }),
    roomSetModel.getAll({ limit: 4, search: keyword }),
    articleModel.getPublished({ limit: 8 }),
  ])

  const products = getPaginatedItems<Product>(productRes[0]).map((product) => ({
    description: product.description,
    href: `/products/${encodeURIComponent(product.public_id)}`,
    image: getProductImage(product),
    meta: product.category?.name || product.code,
    price: product.real_price || product.origin_price || null,
    product,
    title: product.name,
    type: 'product' as const,
  }))

  const rooms = getPaginatedItems<RoomSet>(roomRes[0]).map((room) => ({
    description: room.description,
    href: `/roomsets/${encodeURIComponent(room.public_id)}`,
    image: getRoomImage(room),
    meta: room.room_type?.replace('_', ' '),
    price: room.origin_price || null,
    room,
    title: room.name,
    type: 'room' as const,
  }))

  const normalizedKeyword = keyword.toLowerCase()
  const articles = getPaginatedItems<Article>(articleRes[0])
    .filter((article) =>
      [article.title, article.excerpt, article.content]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(normalizedKeyword),
        ),
    )
    .slice(0, 4)
    .map((article) => ({
      article,
      description: article.excerpt,
      href: getArticleHref(article),
      image: optimizeCloudinaryUrl(article.cover_image),
      meta: article.type,
      title: article.title,
      type: 'article' as const,
    }))

  return { articles, products, rooms }
}

export function flattenSearchResults(results: SearchResults) {
  return [...results.products, ...results.rooms, ...results.articles]
}

import { Product } from './product'

export enum ArticleType {
  INSPIRATION = 'inspiration',
  TIP = 'tip',
}

export enum ArticleStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

export interface Article {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  cover_image: string | null
  type: ArticleType
  status: ArticleStatus
  tags: string[] | null
  products?: Product[]
  published_at: string | null
  createdAt: string
  updatedAt: string
}

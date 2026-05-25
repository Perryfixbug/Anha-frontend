import { Article } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'
import Model from '../request/model'

class ArticleModel extends Model<Article> {
  protected readonly url = '/articles'

  getPublished(
    params?: Record<string, unknown>,
  ): Promise<[Article[] | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/all`, params)
  }

  getBySlug(
    slug: string,
  ): Promise<[Article | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/slug/${slug}`)
  }
}

export const articleModel = new ArticleModel()

import { Hero } from 'types'
import { RequestError } from '@/types/request'
import client from '../request/client'
import Model from '../request/model'

class HeroModel extends Model<Hero> {
  protected readonly url = '/heroes'

  createHero(
    data: Partial<Hero>,
  ): Promise<[Hero | undefined, RequestError | undefined]> {
    return client.post(this.url, data)
  }

  updateHero(
    id: string,
    data: Partial<Hero>,
  ): Promise<[Hero | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/${id}`, data)
  }

  reorder(
    type: Hero['type'],
    ids: string[],
  ): Promise<[Hero[] | undefined, RequestError | undefined]> {
    return client.put(`${this.url}/reorder`, { type, ids })
  }
}

export const heroModel = new HeroModel()

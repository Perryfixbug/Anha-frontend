import { Hero } from 'types'
import Model from '../request/model'

class HeroModel extends Model<Hero> {
  protected readonly url = '/heroes'
}

export const heroModel = new HeroModel()

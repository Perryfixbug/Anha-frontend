import { Category } from 'types'
import Model from '../request/model'

class CategoryModel extends Model<Category> {
  protected readonly url = 'heroes'
}

export const categoryModel = new CategoryModel()

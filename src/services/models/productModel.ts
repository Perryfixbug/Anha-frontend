import { Product } from '@/types'
import Model from '../request/model'

class ProductModel extends Model<Product> {
  protected readonly url = '/products'
}

export const productModel = new ProductModel()

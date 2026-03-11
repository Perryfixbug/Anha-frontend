import { Product } from '@/types'
import Model from '../request/model'

export class ProductModel extends Model<Product> {
  protected readonly url = '/products'
}

export const productModel = new ProductModel()

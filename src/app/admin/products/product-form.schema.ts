import { z } from 'zod'

export {
  formatNumberInput,
  parseBoundedNumberInput,
  parseDecimalInput,
  parseNumberInput,
  parsePercentInput,
} from '@/utils/admin-numeric-input'

const hasLetter = (value: string) => /[\p{L}]/u.test(value)
export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên sản phẩm')
    .refine(hasLetter, 'Tên sản phẩm phải chứa chữ cái, không được chỉ là số'),
  code: z.string().trim().optional(),
  category: z.string().trim().min(1, 'Vui lòng chọn danh mục'),
  origin_price: z.coerce
    .number({ invalid_type_error: 'Giá phải là số hợp lệ' })
    .positive('Giá phải lớn hơn 0'),
  currency: z.enum(['VNĐ', 'USD'], {
    errorMap: () => ({ message: 'Vui lòng chọn tiền tệ' }),
  }),
  sales: z.coerce
    .number({ invalid_type_error: 'Sale phải là số hợp lệ' })
    .min(0, 'Sale không được âm')
    .max(99, 'Sale phải nhỏ hơn 100'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Số lượng phải là số hợp lệ' })
    .int('Số lượng phải là số nguyên')
    .positive('Số lượng phải lớn hơn 0'),
  store: z.coerce
    .number({ invalid_type_error: 'Cửa hàng phải là số hợp lệ' })
    .int('Cửa hàng phải là số nguyên')
    .min(1, 'Cửa hàng phải lớn hơn 0'),
  rate: z.coerce
    .number({ invalid_type_error: 'Rate phải là số hợp lệ' })
    .min(0, 'Rate không được âm')
    .max(100, 'Rate tối đa là 100'),
  size: z.string().trim().optional(),
  material: z.string().trim().optional(),
  warranty: z.string().trim().optional(),
  description: z.string().trim().optional(),
})

export type ProductFormValues = z.infer<typeof productFormSchema>

const normalizeCurrency = (currency?: string | null) => {
  if (currency === 'USD') return 'USD' as const
  return 'VNĐ' as const
}

export const getCategoryNameFromProduct = (
  product?: {
    category?: { name?: string | null } | string | null
  } | null,
  categories: Array<{ id: string | number; name?: string | null }> = [],
) => {
  if (!product?.category) return ''

  if (typeof product.category === 'object') {
    return String(product.category.name || '').trim()
  }

  const matched = categories.find(
    (category) => String(category.id) === String(product.category),
  )

  return matched ? String(matched.name || '').trim() : ''
}

export const getProductFormDefaults = (
  product?: Partial<ProductFormValues> | null,
): ProductFormValues => ({
  name: product?.name || '',
  code: product?.code || '',
  category: product?.category || '',
  origin_price: Number(product?.origin_price || 0),
  currency: normalizeCurrency(product?.currency),
  sales: Number(product?.sales ?? 0),
  quantity:
    product?.quantity !== undefined && product?.quantity !== null
      ? Number(product.quantity)
      : 1,
  store: Number(product?.store || 1),
  rate: Number(product?.rate ?? 5),
  size: product?.size || '',
  material: product?.material || '',
  warranty: product?.warranty || '',
  description: product?.description || '',
})

export const getProductFormDefaultsFromEntity = (
  product?: {
    category?: { name?: string | null } | string | null
    [key: string]: unknown
  } | null,
  categories: Array<{ id: string | number; name?: string | null }> = [],
): ProductFormValues =>
  getProductFormDefaults(
    product
      ? {
          ...(product as Partial<ProductFormValues>),
          category: getCategoryNameFromProduct(product, categories),
        }
      : null,
  )

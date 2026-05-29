import { z } from 'zod'

import { VoucherDiscountType } from '@/types'

export const voucherFormSchema = z
  .object({
    code: z.string().trim().min(1, 'Vui lòng nhập mã voucher'),
    name: z.string().trim().optional(),
    discount_type: z.nativeEnum(VoucherDiscountType),
    discount_value: z.coerce
      .number({ invalid_type_error: 'Giá trị giảm phải là số hợp lệ' })
      .positive('Giá trị giảm phải lớn hơn 0'),
    min_order_amount: z.coerce
      .number({ invalid_type_error: 'Đơn tối thiểu phải là số hợp lệ' })
      .min(0, 'Đơn tối thiểu không được âm'),
    max_discount_amount: z.coerce
      .number({ invalid_type_error: 'Giảm tối đa phải là số hợp lệ' })
      .min(0, 'Giảm tối đa không được âm')
      .optional()
      .nullable(),
    usage_limit: z.coerce
      .number({ invalid_type_error: 'Lượt dùng phải là số hợp lệ' })
      .int('Lượt dùng phải là số nguyên')
      .min(0, 'Lượt dùng không được âm'),
    active: z.boolean(),
    starts_at: z.string().optional(),
    ends_at: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.discount_type === VoucherDiscountType.PERCENT &&
      data.discount_value >= 100
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Giá trị % phải nhỏ hơn 100',
        path: ['discount_value'],
      })
    }
  })

export type VoucherFormValues = z.infer<typeof voucherFormSchema>

export const getVoucherFormDefaults = (
  voucher?: Partial<VoucherFormValues> | null,
): VoucherFormValues => ({
  code: voucher?.code || '',
  name: voucher?.name || '',
  discount_type: voucher?.discount_type || VoucherDiscountType.PERCENT,
  discount_value: Number(voucher?.discount_value || 0),
  min_order_amount: Number(voucher?.min_order_amount ?? 0),
  max_discount_amount:
    voucher?.max_discount_amount !== undefined &&
    voucher?.max_discount_amount !== null
      ? Number(voucher.max_discount_amount)
      : undefined,
  usage_limit: Number(voucher?.usage_limit ?? 0),
  active: voucher?.active !== undefined ? Boolean(voucher.active) : true,
  starts_at: voucher?.starts_at || '',
  ends_at: voucher?.ends_at || '',
})

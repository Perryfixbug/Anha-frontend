import { z } from 'zod'

import { RoomType } from '@/types/model/roomset'

const hasLetter = (value: string) => /[\p{L}]/u.test(value)

export const roomFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên bộ phòng')
    .refine(hasLetter, 'Tên bộ phòng phải chứa chữ cái'),
  room_type: z
    .string()
    .min(1, 'Vui lòng chọn loại phòng')
    .refine(
      (value): value is RoomType =>
        Object.values(RoomType).includes(value as RoomType),
      'Loại phòng không hợp lệ',
    ),
  origin_price: z.coerce
    .number({ invalid_type_error: 'Giá phải là số hợp lệ' })
    .positive('Giá phải lớn hơn 0'),
  currency: z.string().trim().min(1, 'Vui lòng nhập loại tiền'),
  room_discount: z.coerce
    .number({ invalid_type_error: 'Giảm giá phải là số hợp lệ' })
    .min(0, 'Giảm giá không được âm')
    .max(99, 'Giảm giá phải nhỏ hơn 100'),
  store: z.coerce
    .number({ invalid_type_error: 'Cửa hàng phải là số hợp lệ' })
    .int('Cửa hàng phải là số nguyên')
    .min(1, 'Cửa hàng phải lớn hơn 0'),
  rate: z.coerce
    .number({ invalid_type_error: 'Rate phải là số hợp lệ' })
    .min(0, 'Rate không được âm')
    .max(100, 'Rate tối đa là 100'),
  description: z.string().trim().optional(),
})

export type RoomFormValues = z.infer<typeof roomFormSchema>

type RoomFormInput = {
  [K in keyof RoomFormValues]?: RoomFormValues[K] | null
}

export const getRoomFormDefaults = (
  room?: Partial<RoomFormInput> | null,
): RoomFormValues => ({
  name: room?.name || '',
  room_type: (room?.room_type || '') as RoomFormValues['room_type'],
  origin_price: Number(room?.origin_price || 0),
  currency: room?.currency || 'VND',
  room_discount: Number(room?.room_discount ?? 0),
  store: Number(room?.store || 1),
  rate: Number(room?.rate ?? 5),
  description: room?.description || '',
})

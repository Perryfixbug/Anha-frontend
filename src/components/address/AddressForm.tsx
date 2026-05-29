'use client'

import { useForm } from 'react-hook-form'
import { useAddress } from '@/context/address-panel'
import { useEffect, useState } from 'react'
import { shippingModel } from '@/services/models/shippingModel'
import { userModel } from '@/services/models/userModel'
import toast from 'react-hot-toast'
import { useAuthContext } from '@/context/auth'

type AddressFormValues = {
  name: string
  ward: string
  city: string
  district: string
  specific: string
  phone: string
  isDefault: boolean
  province_id?: number
  district_id?: number
  ward_code?: string
  lat?: number
  lng?: number
}

// Custom CSS cho thẻ select
const customSelectStyle =
  "input-address-style w-full appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[position:right_1rem_center] bg-[length:1.25em_1.25em] pr-10 cursor-pointer"

// Hàm Helper để xử lý dữ liệu trả về từ API
const extractArrayData = (data: any): any[] => {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.data)) return data.data
  return []
}

export default function AddressForm() {
  const { openSelect, mode, editingAddress } = useAddress()
  const { register, handleSubmit, reset, setValue, watch } =
    useForm<AddressFormValues>({
      defaultValues: { isDefault: false },
    })

  const [provinces, setProvinces] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const { fetchProfile } = useAuthContext()
  const isEditing = mode === 'edit'
  let submitLabel = 'Save & Continue'
  if (isSaving) {
    submitLabel = 'Saving...'
  } else if (isEditing) {
    submitLabel = 'Update Address'
  }

  const provinceId = watch('province_id') as number | undefined
  const districtId = watch('district_id') as number | undefined

  useEffect(() => {
    if (isEditing && editingAddress) {
      reset({
        name: editingAddress.name || '',
        phone: editingAddress.phone || '',
        city: editingAddress.city || '',
        district: editingAddress.district || '',
        ward: editingAddress.ward || '',
        specific: editingAddress.specific || '',
        isDefault: editingAddress.is_default || false,
        province_id: editingAddress.province_id ?? undefined,
        district_id: editingAddress.district_id ?? undefined,
        ward_code: editingAddress.ward_code ?? undefined,
      })
    }
  }, [isEditing, editingAddress, reset])

  useEffect(() => {
    if (!isEditing && !editingAddress) {
      reset({ isDefault: false })
    }
  }, [editingAddress, isEditing, reset])
  useEffect(() => {
    let mounted = true
    ;(async () => {
      const [data, err] = await shippingModel.getProvinces()
      if (!mounted) return
      if (err || !data) return

      setProvinces(extractArrayData(data))
    })()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!provinceId) return setDistricts([])
    let mounted = true
    ;(async () => {
      const [data] = await shippingModel.getDistricts(provinceId)
      if (!mounted) return

      setDistricts(extractArrayData(data))
    })()
    return () => {
      mounted = false
    }
  }, [provinceId])

  useEffect(() => {
    if (!districtId) return setWards([])
    let mounted = true
    ;(async () => {
      const [data] = await shippingModel.getWards(districtId)
      if (!mounted) return

      setWards(extractArrayData(data))
    })()
    return () => {
      mounted = false
    }
  }, [districtId])

  const onSubmit = async (
    data: AddressFormValues & {
      province_id?: number
      district_id?: number
      ward_code?: string
    },
  ) => {
    setIsSaving(true)
    const payload: Record<string, unknown> = {
      name: data.name,
      phone: data.phone,
      city: data.city,
      district: data.district,
      ward: data.ward,
      specific: data.specific,
      is_default: data.isDefault,
      lat: data.lat,
      lng: data.lng,
    }

    if (data.province_id) payload.province_id = data.province_id
    if (data.district_id) payload.district_id = data.district_id
    if (data.ward_code) payload.ward_code = data.ward_code

    let err
    if (isEditing && editingAddress) {
      const [, updateErr] = await userModel.updateMyAddress(
        editingAddress.id as string,
        payload,
      )
      err = updateErr
    } else {
      const [, createErr] = await userModel.createMyAddress(payload)
      err = createErr
    }
    setIsSaving(false)
    if (err) {
      toast.error(err.message || 'Không thể lưu địa chỉ')
      return
    }
    await fetchProfile()
    toast.success(isEditing ? 'Đã cập nhật địa chỉ' : 'Đã lưu địa chỉ')
    openSelect()
  }

  return (
    <form
      className="bg-white rounded-lg space-y-5"
      onSubmit={handleSubmit(onSubmit)}
    >
      {/* TITLE */}
      <h2 className="text-xl font-medium text-stone-800">
        {isEditing ? 'Edit Shipping Address' : 'Add Shipping Address'}
      </h2>

      {/* TÊN VÀ SỐ ĐIỆN THOẠI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* NAME */}
        <input
          className="input-address-style w-full"
          placeholder="Name"
          {...register('name', { required: true })}
        />

        {/* PHONE */}
        <input
          className="input-address-style w-full"
          placeholder="Phone Number"
          type="tel"
          {...register('phone', {
            required: 'Phone is required',
            pattern: {
              value: /^(\+84|0)(3|5|7|8|9)\d{8}$/,
              message: 'Use a valid Vietnam mobile number',
            },
          })}
        />
      </div>

      {/* PROVINCE */}
      <select
        className={customSelectStyle}
        {...register('province_id')}
        onChange={(e) => {
          const val = Number(e.target.value || '')
          setValue('province_id', val || undefined)
          const prov = provinces.find((p) => p.ProvinceID === val)
          setValue('city', prov?.ProvinceName || '')
        }}
      >
        <option value="">Select province</option>
        {provinces.map((p) => (
          <option key={p.ProvinceID} value={p.ProvinceID}>
            {p.ProvinceName}
          </option>
        ))}
      </select>

      {/* QUẬN/HUYỆN & PHƯỜNG/XÃ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* District select */}
        <select
          className={customSelectStyle}
          disabled={!provinceId}
          {...register('district_id')}
          onChange={(e) => {
            const val = Number(e.target.value || '')
            setValue('district_id', val || undefined)
            const d = districts.find((d) => d.DistrictID === val)
            setValue('district', d?.DistrictName || '')
          }}
        >
          <option value="">Select district</option>
          {districts.map((d) => (
            <option key={d.DistrictID} value={d.DistrictID}>
              {d.DistrictName}
            </option>
          ))}
        </select>

        {/* Ward select */}
        <select
          className={customSelectStyle}
          disabled={!districtId}
          {...register('ward_code')}
          onChange={(e) => {
            const code = e.target.value
            setValue('ward_code', code || undefined)
            const w = wards.find((w) => w.WardCode === code)
            setValue('ward', w?.WardName || '')
          }}
        >
          <option value="">Select ward</option>
          {wards.map((w) => (
            <option key={w.WardCode} value={w.WardCode}>
              {w.WardName}
            </option>
          ))}
        </select>
      </div>

      {/* SPECIFIC ADDRESS */}
      <input
        className="input-address-style w-full"
        placeholder="Apartment, street, house number..."
        {...register('specific')}
      />

      {/* CHECKBOX */}
      <label
        className="flex items-center gap-2 text-sm text-stone-700 mt-2 cursor-pointer select-none"
        htmlFor="isDefault-checkbox"
      >
        <input
          className="w-4 h-4 rounded border-gray-300 text-[#517664] focus:ring-[#517664] cursor-pointer"
          id="isDefault-checkbox"
          type="checkbox"
          {...register('isDefault')}
        />
        <span>Set as default shipping address</span>
      </label>

      {/* BUTTON */}
      <div className="flex justify-end pt-4 border-t border-gray-100">
        <button
          className="bg-[#7ac59f] hover:bg-[#68b58f] text-white px-8 py-3 rounded-full text-base font-light tracking-wide antialiased transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSaving}
          type="submit"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

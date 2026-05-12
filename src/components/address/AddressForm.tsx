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

// Custom CSS cho thẻ select: Xóa mũi tên mặc định, dùng SVG custom và căn lề phải đều đặn
const customSelectStyle = "input-address-style w-full appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[position:right_1rem_center] bg-[length:1.25em_1.25em] pr-10 cursor-pointer"

export default function AddressForm() {
  const { openSelect } = useAddress()
  const { register, handleSubmit, setValue, watch } = useForm<AddressFormValues>({
    defaultValues: { isDefault: false },
  })

  const [provinces, setProvinces] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const { fetchProfile } = useAuthContext()

  const provinceId = watch('province_id') as number | undefined
  const districtId = watch('district_id') as number | undefined

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const [data, err] = await shippingModel.getProvinces()
      if (!mounted) return
      if (err || !data) return
      setProvinces(
        (Array.isArray(data) ? (data as any[]) : data && Array.isArray((data as any).data) ? ((data as any).data as any[]) : [])
      )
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
      setDistricts(
        (Array.isArray(data) ? (data as any[]) : data && Array.isArray((data as any).data) ? ((data as any).data as any[]) : [])
      )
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
      setWards(
        (Array.isArray(data) ? (data as any[]) : data && Array.isArray((data as any).data) ? ((data as any).data as any[]) : [])
      )
    })()
    return () => {
      mounted = false
    }
  }, [districtId])

  const onSubmit = async (data: AddressFormValues & { province_id?: number; district_id?: number; ward_code?: string }) => {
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

    const [, err] = await userModel.createMyAddress(payload)
    setIsSaving(false)
    if (err) {
      toast.error(err.message || 'Không thể lưu địa chỉ')
      return
    }
    await fetchProfile()
    toast.success('Đã lưu địa chỉ')
    openSelect()
  }

  return (
    <form className="bg-white rounded-lg space-y-5" onSubmit={handleSubmit(onSubmit)}>
      {/* TITLE */}
      <h2 className="text-xl font-medium text-stone-800">Shipping Address</h2>

      {/* TÊN VÀ SỐ ĐIỆN THOẠI (Chung dòng trên Desktop, xếp chồng trên Mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* NAME */}
        <input
          {...register('name', { required: true })}
          className="input-address-style w-full"
          placeholder="Name"
        />

        {/* PHONE */}
        <input
          type="tel"
          {...register('phone', {
            required: 'Phone is required',
            pattern: {
              value: /^(\+84|0)(3|5|7|8|9)\d{8}$/,
              message: 'Use a valid Vietnam mobile number'
            }
          })}
          className="input-address-style w-full"
          placeholder="Phone Number"
        />
      </div>

      {/* PROVINCE */}
      <select
        {...register('province_id')}
        className={customSelectStyle}
        onChange={(e) => {
          const val = Number(e.target.value || '')
          setValue('province_id', val || undefined)
          const prov = provinces.find((p) => p.ProvinceID === val)
          setValue('city', prov?.ProvinceName || '')
        }}
      >
        <option value="">Select province</option>
        {((Array.isArray(provinces) ? (provinces as any[]) : []) as any[]).map((p) => (
          <option key={p.ProvinceID} value={p.ProvinceID}>
            {p.ProvinceName}
          </option>
        ))}
      </select>

      {/* QUẬN/HUYỆN & PHƯỜNG/XÃ (Chung dòng) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* District select */}
        <select
          {...register('district_id')}
          className={customSelectStyle}
          onChange={(e) => {
            const val = Number(e.target.value || '')
            setValue('district_id', val || undefined)
            const d = districts.find((d) => d.DistrictID === val)
            setValue('district', d?.DistrictName || '')
          }}
          disabled={!provinceId}
        >
          <option value="">Select district</option>
          {((Array.isArray(districts) ? (districts as any[]) : []) as any[]).map((d) => (
            <option key={d.DistrictID} value={d.DistrictID}>
              {d.DistrictName}
            </option>
          ))}
        </select>

        {/* Ward select */}
        <select
          {...register('ward_code')}
          className={customSelectStyle}
          onChange={(e) => {
            const code = e.target.value
            setValue('ward_code', code || undefined)
            const w = wards.find((w) => w.WardCode === code)
            setValue('ward', w?.WardName || '')
          }}
          disabled={!districtId}
        >
          <option value="">Select ward</option>
          {((Array.isArray(wards) ? (wards as any[]) : []) as any[]).map((w) => (
            <option key={w.WardCode} value={w.WardCode}>
              {w.WardName}
            </option>
          ))}
        </select>
      </div>

      {/* SPECIFIC ADDRESS */}
      <input
        {...register('specific')}
        className="input-address-style w-full"
        placeholder="Apartment, street, house number..."
      />

      {/* CHECKBOX */}
      <div className="flex items-center gap-2 text-sm text-stone-700 mt-2">
        <input 
          type="checkbox" 
          {...register('isDefault')} 
          className="w-4 h-4 rounded border-gray-300 text-[#517664] focus:ring-[#517664] cursor-pointer" 
        />
        <label className="cursor-pointer" onClick={() => setValue('isDefault', !watch('isDefault'))}>
          Set as default shipping address
        </label>
      </div>

      {/* BUTTON: Đồng bộ CSS */}
      <div className="flex justify-end pt-4 border-t border-gray-100">
        <button
          className="bg-[#7ac59f] hover:bg-[#68b58f] text-white px-8 py-3 rounded-full text-base font-light tracking-wide antialiased transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          type="submit"
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save & Continue'}
        </button>
      </div>
    </form>
  )
}
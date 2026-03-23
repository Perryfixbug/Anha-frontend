'use client'

import { useForm } from 'react-hook-form'
import { useAddress } from '@/context/address-panel'

type AddressFormValues = {
  name: string
  ward: string
  city: string
  street: string
  specific: string
  phone: string
  isDefault: boolean
}

export default function AddressForm() {
  const { openSelect } = useAddress()

  const {
    register,
    handleSubmit,
  } = useForm<AddressFormValues>({
    defaultValues: {
      isDefault: false,
    },
  })

  const onSubmit = (data: AddressFormValues) => {
    console.log(data)
    openSelect()
  }

  return (
    <form
      className="rounded-lg space-y-4"
      onSubmit={handleSubmit(onSubmit)}
    >
      {/* TITLE */}
      <h2 className="text-xl font-semibold">
        Shipping Address
      </h2>

      {/* NAME */}
      <input
        {...register('name', { required: true })}
        className="input-address-style"
        placeholder="Name"
      />

      {/* SPECIFIC ADDRESS */}
      <input
        {...register('specific', { required: true })}
        className="input-address-style"
        placeholder="Specific address"
      />

      {/* ward */}
      <input
        {...register('ward')}
        className="input-address-style"
        placeholder="Ward"
      />

      {/* CITY + DISTRICT */}
      <div className="grid grid-cols-2 gap-3">
        <select
          {...register('city', { required: true })}
          className="input-address-style"
        >
          <option>Hà Nội</option>
          <option>HCM</option>
        </select>

        <select
          {...register('street', { required: true })}
          className="input-address-style"
        >
          <option value="">Hoang Mai</option>
          <option value="">Cau Giay</option>
        </select>
      </div>

      {/* PHONE */}
      <div>
        <input
          {...register('phone', { required: true })}
          className="input-address-style"
          placeholder="Phone Number"
        />

        <p className="text-sm text-gray-500 mt-1">
          This number may be used to contact you to
          schedule or facilitate your delivery or service
          appointments.
        </p>
      </div>

      {/* CHECKBOX */}
      <div className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          {...register('isDefault')}
          className="w-4 h-4"
        />
        Set as default shipping address
      </div>

      {/* BUTTON */}
      <div className="flex justify-end pt-2">
        <button
          className="
            bg-emerald-500
            hover:bg-emerald-600
            text-white
            px-6 py-2
            rounded-full
            transition
          "
          type="submit"
        >
          Save & Continue
        </button>
      </div>
    </form>
  )
}

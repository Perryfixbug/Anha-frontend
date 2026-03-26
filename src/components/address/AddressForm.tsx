'use client'

import { useForm } from 'react-hook-form'
import { useAddress } from '@/context/address-panel'
import { useRef } from 'react'
import { Autocomplete } from '@react-google-maps/api'

type AddressFormValues = {
  name: string
  ward: string
  city: string
  district: string
  specific: string
  phone: string
  isDefault: boolean
}

export default function AddressForm() {
  const { openSelect } = useAddress()

  const { register, handleSubmit } = useForm<AddressFormValues>({
    defaultValues: {
      isDefault: false,
    },
  })

  const onSubmit = (data: AddressFormValues) => {
    console.log(data)
    openSelect()
  }

  const autoRef = useRef<google.maps.places.Autocomplete | null>(null)

  const onLoad = (autocomplete: google.maps.places.Autocomplete) => {
    autoRef.current = autocomplete
  }

  const onPlaceChanged = () => {
    const place = autoRef.current?.getPlace()

    if (!place?.geometry) return

    const lat = place.geometry.location?.lat()
    const lng = place.geometry.location?.lng()

    console.log('Address:', place.formatted_address)
    console.log('Lat:', lat)
    console.log('Lng:', lng)
  }

  return (
    <form className="rounded-lg space-y-4" onSubmit={handleSubmit(onSubmit)}>
      {/* TITLE */}
      <h2 className="text-xl font-semibold">Shipping Address</h2>

      {/* NAME */}
      <input
        {...register('name', { required: true })}
        className="input-address-style"
        placeholder="Name"
      />

      <Autocomplete
        options={{
          componentRestrictions: { country: 'vn' },
        }}
        onLoad={onLoad}
        onPlaceChanged={onPlaceChanged}
      >
        <input
          className="input-address-style"
          placeholder="Enter your address..."
          type="text"
        />
      </Autocomplete>

      {/* SPECIFIC ADDRESS */}
      <input
        {...register('specific', { required: true })}
        className="input-address-style !bg-gray-200"
        placeholder="Specific address"
        disabled
      />

      {/* ward */}
      <input
        {...register('district')}
        className="input-address-style !bg-gray-200"
        placeholder="District"
        disabled
      />

      {/* CITY + DISTRICT */}
      <div className="grid grid-cols-2 gap-3">
        <input
          {...register('city', { required: true })}
          className="input-address-style !bg-gray-200"
          placeholder="City"
          disabled
        />

        <input
          {...register('ward', { required: true })}
          className="input-address-style !bg-gray-200"
          placeholder="Ward"
          disabled
        />
      </div>

      {/* PHONE */}
      <div>
        <input
          {...register('phone', { required: true })}
          className="input-address-style"
          placeholder="Phone Number"
        />

        <p className="text-sm text-gray-500 mt-1">
          This number may be used to contact you to schedule or facilitate your
          delivery or service appointments.
        </p>
      </div>

      {/* CHECKBOX */}
      <div className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('isDefault')} className="w-4 h-4" />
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

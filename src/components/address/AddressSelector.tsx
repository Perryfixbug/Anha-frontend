'use client'

import { useAddress } from '@/context/address-panel'
import { addressToString } from '@/utils/address-to-string'
import { Trash2 } from 'lucide-react'
import clsx from 'clsx'

export default function AddressSelector() {
  const { openAdd, close } = useAddress()
  const { deliveryTo, addresses, onChangeDeliveryTo } = useAddress()

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg">Shipping Address</h2>

      {addresses &&
        addresses.map((add) => {
          const isSelected = deliveryTo?.id === add.id

          return (
            <button
              key={add.id}
              className={clsx(
                'w-full border rounded-lg p-4 flex justify-between h-40 cursor-pointer transition',
                isSelected
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'hover:border-gray-300',
              )}
              onClick={() => onChangeDeliveryTo(add)}
            >
              {/* LEFT */}
              <div className="flex gap-3">
                {/* RADIO */}
                <input
                  checked={isSelected}
                  className="accent-brand-mint/60"
                  type="radio"
                  onChange={() => onChangeDeliveryTo(add)}
                />

                <div className="flex flex-col items-start">
                  <p className="font-medium">{add.name}</p>

                  <p className="text-sm text-gray-500 mb-2">
                    {addressToString(add)}
                  </p>

                  <p>{add.phone}</p>
                </div>
              </div>

              {/* RIGHT (ONLY SELECTED) */}
              {isSelected && (
                <div className="flex flex-col justify-between items-end">
                  <Trash2
                    className="cursor-pointer text-gray-500 hover:text-red-500"
                    size={20}
                    onClick={(e) => {
                      e.stopPropagation()
                      // delete logic here
                    }}
                  />

                  <button
                    className="bg-emerald-500 text-white px-4 py-1 rounded-full text-sm h-10"
                    onClick={(e) => {
                      e.stopPropagation()
                      close()
                    }}
                  >
                    Continue
                  </button>
                </div>
              )}
            </button>
          )
        })}

      <button
        className="border rounded-full px-4 py-2 text-sm text-gray-600 
                 hover:border-emerald-500 hover:text-emerald-500"
        onClick={openAdd}
      >
        + Add New Address
      </button>
    </div>
  )
}

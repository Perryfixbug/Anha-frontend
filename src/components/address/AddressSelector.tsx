'use client'

import { useAddress } from '@/context/address-panel'
import { useAuthContext } from '@/context/auth'
import { userModel } from '@/services/models/userModel'
import toast from 'react-hot-toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useState } from 'react'
import { addressToString } from '@/utils/address-to-string'
import { Trash2, Edit2 } from 'lucide-react'
import clsx from 'clsx'

export default function AddressSelector() {
  const {
    openAdd,
    openEdit,
    close,
    deliveryTo,
    addresses,
    onChangeDeliveryTo,
  } = useAddress()
  const { fetchProfile } = useAuthContext()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDeleteClick = (addressId: string) => {
    setSelectedDeleteId(addressId)
    setIsConfirmOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedDeleteId) return
    setIsDeleting(true)
    try {
      const [, err] = await userModel.deleteMyAddress(selectedDeleteId)
      if (err) {
        toast.error(err.message || 'Không thể xóa địa chỉ')
        return
      }
      await fetchProfile()
      toast.success('Đã xóa địa chỉ')
    } catch (e) {
      window.location.reload()
    } finally {
      setIsDeleting(false)
      setIsConfirmOpen(false)
      setSelectedDeleteId(null)
    }
  }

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
                  <div className="flex gap-2">
                    <Edit2
                      className="cursor-pointer text-gray-500 hover:text-blue-500"
                      size={20}
                      onClick={(e) => {
                        e.stopPropagation()
                        openEdit(add)
                      }}
                    />
                    <Trash2
                      className="cursor-pointer text-gray-500 hover:text-red-500"
                      size={20}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteClick(String(add.id))
                      }}
                    />
                  </div>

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

      <ConfirmDialog
        cancelText="Cancel"
        confirmText="Delete"
        isLoading={isDeleting}
        isOpen={isConfirmOpen}
        message="Are you sure you want to delete this address? This action cannot be undone."
        title="Delete Address"
        isDangerous
        onCancel={() => {
          setIsConfirmOpen(false)
          setSelectedDeleteId(null)
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

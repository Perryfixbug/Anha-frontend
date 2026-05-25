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
            <div
              key={add.id}
              className={clsx(
                'w-full rounded-lg border p-4 transition',
                isSelected
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'hover:border-gray-300',
              )}
            >
              <button
                className="flex w-full items-start gap-3 text-left"
                type="button"
                onClick={() => onChangeDeliveryTo(add)}
              >
                <input
                  checked={isSelected}
                  className="mt-1 shrink-0 accent-brand-mint/60"
                  type="radio"
                  onChange={() => onChangeDeliveryTo(add)}
                />

                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-6 text-gray-900">
                    {add.name}
                  </p>

                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    {addressToString(add)}
                  </p>

                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {add.phone}
                  </p>
                </div>
              </button>

              {isSelected && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-4">
                  <div className="flex gap-2">
                    <button
                      aria-label="Edit address"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-white hover:text-blue-500"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        openEdit(add)
                      }}
                    >
                      <Edit2 size={20} />
                    </button>
                    <button
                      aria-label="Delete address"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-white hover:text-red-500"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteClick(String(add.id))
                      }}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>

                  <button
                    className="h-11 flex-1 rounded-full bg-emerald-500 px-5 text-sm font-bold text-white sm:flex-none"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      close()
                    }}
                  >
                    Continue
                  </button>
                </div>
              )}
            </div>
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

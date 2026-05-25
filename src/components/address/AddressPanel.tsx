'use client'

import { ChevronLeft } from 'lucide-react'
import { useAddress } from '@/context/address-panel'
import AddressSelector from './AddressSelector'
import AddressForm from './AddressForm'

export default function AddressPanel() {
  const { mode, close } = useAddress()

  return (
    <div className="rounded-lg border bg-white p-4 sm:p-6">
      <button
        className="flex items-center gap-2 mb-4 text-sm hover:underline"
        onClick={close}
      >
        <ChevronLeft size={18} />
        Back to cart
      </button>

      {mode === 'select' && <AddressSelector />}
      {(mode === 'add' || mode === 'edit') && <AddressForm />}
    </div>
  )
}

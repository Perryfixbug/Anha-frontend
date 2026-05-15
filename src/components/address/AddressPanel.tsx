'use client'

import { ChevronLeft } from 'lucide-react'
import { useAddress } from '@/context/address-panel'
import AddressSelector from './AddressSelector'
import AddressForm from './AddressForm'

export default function AddressPanel() {
  const { mode, close } = useAddress()

  return (
    <div className="bg-white p-6 rounded-lg border">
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

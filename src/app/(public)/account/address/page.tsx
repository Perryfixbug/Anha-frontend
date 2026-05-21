'use client'

import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import AddressForm from '@/components/address/AddressForm'
import AddressSelector from '@/components/address/AddressSelector'
import { ROUTES } from '@/constants/routes'
import { AddressProvider, useAddress } from '@/context/address-panel'

function AccountAddressContent() {
  const { mode } = useAddress()

  return (
    <main className="min-h-screen bg-[#FCFAF6] py-10">
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#704635] transition hover:text-brand-mint"
          href={ROUTES.ACCOUNT}
        >
          <ChevronLeft className="h-4 w-4" />
          Back to profile
        </Link>

        <div className="rounded-md border border-[#E7D6C4] bg-white p-6 shadow-sm">
          {mode === 'select' && <AddressSelector />}
          {(mode === 'add' || mode === 'edit') && <AddressForm />}
        </div>
      </section>
    </main>
  )
}

export default function AccountAddressPage() {
  return (
    <AddressProvider>
      <AccountAddressContent />
    </AddressProvider>
  )
}

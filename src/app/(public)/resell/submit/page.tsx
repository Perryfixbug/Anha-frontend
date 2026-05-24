'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'
import { resellRequestModel } from '@/services/models/resellRequestModel'
import { userModel } from '@/services/models/userModel'
import { Address } from '@/types'

const photoRequirements = [
  { label: 'Front side', name: 'front_photo' },
  { label: 'Back side', name: 'back_photo' },
  { label: 'Left side', name: 'left_photo' },
  { label: 'Right side', name: 'right_photo' },
]

const inputClass =
  'w-full rounded-sm border border-slate-200 bg-white px-4 py-3 outline-none focus:border-brand-mint'

export default function ResellSubmitPage() {
  const { user } = useAuthContext()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const loadAddresses = async () => {
      if (!user) return
      const [data] = await userModel.getMyAddresses()
      const list = Array.isArray(data) ? (data as Address[]) : []
      setAddresses(list)
      setSelectedAddressId(
        list.find((address) => address.is_default)?.id || list[0]?.id || '',
      )
    }

    loadAddresses()
  }, [user])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!user) {
      toast.error('Please sign in before sending a resell request')
      return
    }

    if (!selectedAddressId) {
      toast.error('Please choose a pickup address')
      return
    }

    const form = event.currentTarget
    const formData = new FormData(form)
    formData.set('address_id', selectedAddressId)

    setSubmitting(true)
    const [, error] = await resellRequestModel.createWithFiles(formData)
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not send request')
      return
    }

    toast.success('Request sent. We will contact you after grading.')
    form.reset()
  }

  return (
    <main className="bg-white">
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <Link
            className="text-sm font-black uppercase tracking-[0.18em] text-brand-mint"
            href={ROUTES.RESELL}
          >
            Back to resell
          </Link>
          <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-brand-dark">
            Submit a resell request
          </h1>
          <p className="mt-5 text-base leading-8 text-brand-gray">
            Choose whether you want to resell or trade in, pick a pickup
            address, then upload four clear photos from the front, back, left
            and right sides.
          </p>

          {!user && (
            <Link
              className="mt-8 inline-flex bg-brand-mint px-6 py-3 text-sm font-black text-white"
              href={ROUTES.LOGIN}
            >
              Sign in to continue
            </Link>
          )}
        </div>

        <form
          className="rounded-md border border-slate-200 bg-[#FCF8F3] p-6 shadow-sm"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 sm:col-span-2" htmlFor="resell-type">
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Request type
              </span>
              <select
                className={inputClass}
                id="resell-type"
                name="type"
                required
              >
                <option value="resell">Resell</option>
                <option value="trade_in">Trade in old item</option>
              </select>
            </label>

            <label className="space-y-2 sm:col-span-2" htmlFor="resell-address">
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Pickup address
              </span>
              <select
                className={inputClass}
                disabled={!addresses.length}
                id="resell-address"
                value={selectedAddressId}
                required
                onChange={(event) => setSelectedAddressId(event.target.value)}
              >
                {!addresses.length && (
                  <option value="">No address found</option>
                )}
                {addresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {[
                      address.specific,
                      address.ward,
                      address.district,
                      address.city,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </option>
                ))}
              </select>
              <Link
                className="inline-flex text-sm font-bold text-brand-mint"
                href={ROUTES.ACCOUNT_ADDRESS}
              >
                Manage pickup addresses
              </Link>
            </label>

            <label className="space-y-2" htmlFor="resell-product-code">
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Product code
              </span>
              <input
                className={inputClass}
                id="resell-product-code"
                name="product_code"
                placeholder="PD12345"
                required
              />
            </label>
            <label className="space-y-2" htmlFor="resell-product-name">
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Product name
              </span>
              <input
                className={inputClass}
                id="resell-product-name"
                name="product_name"
                placeholder="Oak dining table"
                required
              />
            </label>

            <label
              className="space-y-2 sm:col-span-2"
              htmlFor="resell-furniture-type"
            >
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Furniture type
              </span>
              <input
                className={inputClass}
                id="resell-furniture-type"
                name="furniture_type"
                placeholder="Sofa, table, bed..."
              />
            </label>

            <div className="space-y-3 sm:col-span-2">
              <div>
                <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                  Product photos
                </span>
                <p className="mt-1 text-sm font-medium text-brand-gray">
                  Upload all 4 sides: front, back, left and right.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {photoRequirements.map((photo) => (
                  <label
                    key={photo.name}
                    className="rounded-sm border border-dashed border-slate-300 bg-white p-4"
                    htmlFor={`resell-${photo.name}`}
                  >
                    <span className="mb-3 block text-sm font-black text-brand-dark">
                      {photo.label}
                    </span>
                    <input
                      accept="image/*"
                      className="w-full text-sm font-semibold text-slate-500 file:mr-3 file:rounded-sm file:border-0 file:bg-brand-mint file:px-4 file:py-2 file:text-sm file:font-black file:text-white"
                      id={`resell-${photo.name}`}
                      name={photo.name}
                      type="file"
                      required
                    />
                  </label>
                ))}
              </div>
            </div>

            <label
              className="space-y-2 sm:col-span-2"
              htmlFor="resell-item-details"
            >
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Item details
              </span>
              <textarea
                className="min-h-40 w-full resize-y rounded-sm border border-slate-200 bg-white px-4 py-3 outline-none focus:border-brand-mint"
                id="resell-item-details"
                name="item_details"
                placeholder="Condition, size, material, notes..."
              />
            </label>
          </div>
          <button
            className="mt-6 w-full bg-brand-mint px-6 py-4 text-sm font-black uppercase tracking-[0.15em] text-white transition hover:bg-brand-mint/90 disabled:opacity-60"
            disabled={submitting || !user}
            type="submit"
          >
            {submitting ? 'Sending...' : 'Send request'}
          </button>
        </form>
      </section>
    </main>
  )
}

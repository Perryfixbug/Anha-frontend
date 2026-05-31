'use client'

import Link from 'next/link'
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'
import { resellRequestModel } from '@/services/models/resellRequestModel'
import { userModel } from '@/services/models/userModel'
import { Address } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const photoRequirements = [
  { label: 'Front side', name: 'front_photo' },
  { label: 'Back side', name: 'back_photo' },
  { label: 'Left side', name: 'left_photo' },
  { label: 'Right side', name: 'right_photo' },
] as const

type PhotoFieldName = (typeof photoRequirements)[number]['name']

const inputClass =
  'w-full min-w-0 rounded-sm border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint'

export default function ResellSubmitPage() {
  const { user } = useAuthContext()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [photoPreviews, setPhotoPreviews] = useState<
    Partial<Record<PhotoFieldName, string>>
  >({})
  const photoPreviewsRef = useRef<Partial<Record<PhotoFieldName, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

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

  useEffect(() => {
    photoPreviewsRef.current = photoPreviews
  }, [photoPreviews])

  useEffect(() => {
    return () => {
      Object.values(photoPreviewsRef.current).forEach((previewUrl) => {
        if (previewUrl) URL.revokeObjectURL(previewUrl)
      })
    }
  }, [])

  const handlePhotoChange = (
    name: PhotoFieldName,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    setPhotoPreviews((current) => {
      const currentPreview = current[name]

      if (currentPreview) {
        URL.revokeObjectURL(currentPreview)
      }

      if (!file) {
        const next = { ...current }
        delete next[name]
        return next
      }

      return {
        ...current,
        [name]: URL.createObjectURL(file),
      }
    })
  }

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
    setSubmitted(true)
    setPhotoPreviews((current) => {
      Object.values(current).forEach((previewUrl) => {
        if (previewUrl) URL.revokeObjectURL(previewUrl)
      })
      return {}
    })
  }

  return (
    <main className="overflow-x-hidden bg-[#FCF8F3]">
      <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-32 pt-6 sm:px-6 sm:pb-20 sm:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:px-8 lg:py-20">
        <div className="space-y-3 lg:space-y-4">
          <Link
            className="text-xs font-black uppercase tracking-[0.18em] text-brand-mint sm:text-sm"
            href={ROUTES.RESELL}
          >
            Back to resell
          </Link>
          <h1 className="font-serif text-3xl font-bold leading-tight text-brand-dark sm:text-5xl">
            Submit a resell request
          </h1>
          <p className="max-w-xl text-sm leading-6 text-brand-gray sm:text-base sm:leading-8">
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

        {submitted ? (
          <section className="rounded-sm border border-slate-200 bg-white p-6 shadow-sm sm:rounded-md sm:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-mint/10 text-2xl font-black text-brand-mint">
              ✓
            </div>
            <h2 className="mt-5 font-serif text-3xl font-bold text-brand-dark">
              Request submitted successfully
            </h2>
            <p className="mt-3 text-sm leading-7 text-brand-gray">
              Your resell request has been sent. Anha will review the photos,
              estimate the item value and send an offer to your account.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                className="inline-flex items-center justify-center rounded-sm bg-brand-mint px-5 py-3 text-sm font-black text-white transition hover:bg-brand-mint/90"
                href={ROUTES.RESELL}
              >
                Go to resell
              </Link>
              <button
                className="inline-flex items-center justify-center rounded-sm border border-brand-mint px-5 py-3 text-sm font-black text-brand-mint transition hover:bg-brand-mint hover:text-white"
                type="button"
                onClick={() => setSubmitted(false)}
              >
                Send another request
              </button>
            </div>
          </section>
        ) : (
          <form
            className="touch-pan-y rounded-sm border border-slate-200 bg-white p-4 shadow-sm sm:rounded-md sm:p-6"
            onSubmit={handleSubmit}
          >
            <div className="grid gap-5 sm:grid-cols-2">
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

              <label
                className="space-y-2 sm:col-span-2"
                htmlFor="resell-address"
              >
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
                      className="rounded-sm border border-dashed border-slate-300 bg-white p-3 sm:p-4"
                      htmlFor={`resell-${photo.name}`}
                    >
                      <span className="mb-3 block text-sm font-black text-brand-dark">
                        {photo.label}
                      </span>
                      {photoPreviews[photo.name] && (
                        <img
                          alt={photo.label}
                          className="mb-3 aspect-[4/3] w-full rounded-sm border border-slate-100 object-cover"
                          src={optimizeCloudinaryUrl(photoPreviews[photo.name])}
                        />
                      )}
                      <input
                        accept="image/*"
                        className="w-full min-w-0 text-sm font-semibold text-slate-500 file:mr-3 file:rounded-sm file:border-0 file:bg-brand-mint file:px-3 file:py-2 file:text-sm file:font-black file:text-white"
                        id={`resell-${photo.name}`}
                        name={photo.name}
                        type="file"
                        required
                        onChange={(event) =>
                          handlePhotoChange(photo.name, event)
                        }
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
                  className="min-h-36 w-full resize-y rounded-sm border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint sm:min-h-40"
                  id="resell-item-details"
                  name="item_details"
                  placeholder="Condition, size, material, notes..."
                />
              </label>
            </div>
            <button
              className="mt-6 w-full rounded-sm bg-brand-mint px-6 py-4 text-sm font-black uppercase tracking-[0.15em] text-white transition hover:bg-brand-mint/90 disabled:opacity-60"
              disabled={submitting || !user}
              type="submit"
            >
              {submitting ? 'Sending...' : 'Send request'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}

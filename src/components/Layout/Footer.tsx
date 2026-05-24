'use client'

import Link from 'next/link'
import { Bell, BellOff, Mail } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'
import { userModel } from '@/services/models/userModel'

const socialLinks = [
  {
    href: process.env.NEXT_PUBLIC_FACEBOOK_URL || '#',
    label: 'Facebook',
  },
  {
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '#',
    label: 'Instagram',
  },
  {
    href: process.env.NEXT_PUBLIC_TWITTER_URL || '#',
    label: 'Twitter',
  },
]

const contactEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'anhafurni@gmail.com'

export default function Footer() {
  const { fetchProfile, isLogin, user } = useAuthContext()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleBroadcastToggle = async () => {
    if (!user) return

    const nextValue = !user.receive_broadcast
    setIsSubmitting(true)
    const [, error] = await userModel.updateBroadcastPreference(nextValue)
    setIsSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not update broadcast preference')
      return
    }

    await fetchProfile()
    toast.success(
      nextValue
        ? 'You will receive Anha updates'
        : 'You unsubscribed from Anha updates',
    )
  }

  return (
    <footer className="mt-12 border-t border-gray-200 bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-5 lg:gap-12">
          <div>
            <h3 className="mb-4 font-serif text-2xl font-bold text-brand-dark">
              Anha
            </h3>
            <p className="text-sm leading-relaxed text-gray-500">
              Worldwide furniture store since 2020.
            </p>
            <a
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition-colors hover:text-brand-mint"
              href={`mailto:${contactEmail}`}
            >
              <Mail className="h-4 w-4" />
              {contactEmail}
            </a>
          </div>

          <div>
            <h4 className="mb-6 font-bold text-brand-dark">Menu</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.PRODUCTS}
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.ROOMS}
                >
                  Rooms
                </Link>
              </li>
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.INSPIRATION}
                >
                  Inspirations
                </Link>
              </li>
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.ABOUT_US}
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 font-bold text-brand-dark">Account</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.ACCOUNT}
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.CHECKOUT}
                >
                  Checkout
                </Link>
              </li>
              <li>
                <Link
                  className="transition-colors hover:text-brand-mint"
                  href={ROUTES.CART}
                >
                  My Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 font-bold text-brand-dark">Stay Connected</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              {socialLinks.map((item) => (
                <li key={item.label}>
                  <a
                    className="transition-colors hover:text-brand-mint"
                    href={item.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-6 font-bold text-brand-dark">Stay Updated</h4>
            {isLogin ? (
              <button
                className={`inline-flex w-full items-center justify-center gap-2 rounded-sm px-4 py-3 text-[13px] font-bold text-white transition disabled:opacity-60 ${
                  user?.receive_broadcast
                    ? 'bg-slate-900 hover:bg-slate-800'
                    : 'bg-brand-mint hover:bg-brand-mint/90'
                }`}
                disabled={isSubmitting}
                type="button"
                onClick={handleBroadcastToggle}
              >
                {user?.receive_broadcast ? (
                  <BellOff className="h-4 w-4" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
                {user?.receive_broadcast ? 'Unsubscribe' : 'Receive updates'}
              </button>
            ) : (
              <Link
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-brand-mint px-4 py-3 text-[13px] font-bold text-white transition hover:bg-brand-mint/90"
                href={ROUTES.LOGIN}
              >
                <Bell className="h-4 w-4" />
                Sign in for updates
              </Link>
            )}
          </div>
        </div>

        <div className="mt-16 border-t border-gray-100 pt-8 text-[13px] text-gray-400">
          © 2026 Anha Living. All Rights Reserved.
        </div>
      </div>
    </footer>
  )
}

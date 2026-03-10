'use client'

import Link from 'next/link'

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  if (!isOpen) return null

  return (
    <div className="absolute right-0 top-12 w-48 bg-white border border-gray-100 shadow-lg rounded-md py-2 z-50 flex flex-col">
      <div className="px-4 py-2 border-b border-gray-50 mb-1">
        <p className="text-sm font-semibold text-brand-dark">Trung Trần</p>
        <p className="text-xs text-brand-gray">user@anha.com</p>
      </div>

      <Link
        className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
        href="/account"
        onClick={onClose}
      >
        My Account
      </Link>
      <Link
        className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
        href="/orders"
        onClick={onClose}
      >
        My Orders
      </Link>

      <div className="border-t border-gray-100 mt-1 pt-1">
        <button
          className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
          onClick={onClose}
        >
          Logout
        </button>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { ROUTES } from '@/constants/routes'
import { ROLE } from '@/types'
import { toast } from 'react-hot-toast'
import { useAuthContext } from '@/context/auth'

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
  user?: { name?: string; email?: string; role?: ROLE | string } | null
}

export default function ProfileModal({
  isOpen,
  onClose,
  user,
}: ProfileModalProps) {
  if (!isOpen) return null

  const { logout } = useAuthContext()
  const displayName = user?.name?.trim() || user?.email || 'User'
  const showEmailBelow = user?.name?.trim() && user?.email
  const canAccessAdmin =
    user?.role === ROLE.ADMIN || user?.role === ROLE.MANAGER

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Đăng xuất thành công')
    } catch (error) {
      toast.error('Có lỗi xảy ra khi đăng xuất')
    }
  }

  return (
    <div className="absolute right-0 top-12 w-48 bg-white border border-gray-100 shadow-lg rounded-md py-2 z-50 flex flex-col">
      <div className="px-4 py-2 border-b border-gray-50 mb-1">
        <p className="text-sm font-semibold text-brand-dark">{displayName}</p>
        {showEmailBelow && (
          <p className="text-xs text-brand-gray">{user.email}</p>
        )}
      </div>

      <Link
        className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
        href={ROUTES.ACCOUNT}
        onClick={onClose}
      >
        My Account
      </Link>
      <Link
        className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
        href={ROUTES.MY_ORDERS}
        onClick={onClose}
      >
        My Orders
      </Link>
      <Link
        className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
        href={ROUTES.SETTINGS}
        onClick={onClose}
      >
        Settings
      </Link>
      {canAccessAdmin && (
        <Link
          className="px-4 py-2 text-sm text-brand-dark hover:bg-brand-beige hover:text-brand-mint transition-colors"
          href={ROUTES.ADMIN_DASHBOARD}
          onClick={onClose}
        >
          Admin
        </Link>
      )}

      <div className="border-t border-gray-100 mt-1 pt-1">
        <button
          className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
          onClick={() => {
            onClose()
            handleLogout()
          }}
        >
          Logout
        </button>
      </div>
    </div>
  )
}

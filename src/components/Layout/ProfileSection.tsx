'use client'

import { useState } from 'react'
import Link from 'next/link'
import { User } from 'lucide-react'
import { useAuthContext } from '@/context/auth'
import ProfileModal from './ProfileModal'

export default function ProfileSection() {
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const { isLogin, user } = useAuthContext()

  return isLogin && user ? (
    <div className="relative">
      <button
        className="w-9 h-9 rounded-full bg-brand-mint text-white border border-brand-mint/20 flex items-center justify-center transition-all hover:scale-105 shadow-sm"
        onClick={() => setIsProfileOpen(!isProfileOpen)}
      >
        <span className="text-[14px] font-bold">
          {user?.name.charAt(0).toUpperCase()}
        </span>
      </button>

      <ProfileModal
        isOpen={isProfileOpen}
        user={user}
        onClose={() => setIsProfileOpen(false)}
      />
    </div>
  ) : (
    <Link
      className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm hover:border-brand-mint transition-all"
      href="/login"
    >
      <User className="w-4 h-4 text-gray-500" />
    </Link>
  )
}

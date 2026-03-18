'use client'

import { useRouter } from 'next/navigation'
import { ReactNode, useEffect } from 'react'

import { useAuthContext } from '@/context/auth'
import { ROUTES } from '@/constants/routes'

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user, isLogin, loading } = useAuthContext()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!isLogin) {
        // Nếu chưa đăng nhập, chuyển về trang login
        router.replace(ROUTES.LOGIN)
      } else if (user?.role === 'user' || !user?.role) {
        // Nếu là user thường hoặc không có role (không hợp lệ), chuyển về trang chủ
        router.replace(ROUTES.DASHBOARD)
      }
    }
  }, [isLogin, user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-mint border-t-transparent" />
      </div>
    )
  }

  // Chỉ cho phép các role khác 'user' truy cập (admin, moderator, v.v.)
  if (!isLogin || user?.role === 'user' || !user?.role) {
    return null
  }

  return <>{children}</>
}

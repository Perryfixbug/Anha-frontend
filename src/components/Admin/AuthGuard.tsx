'use client'

import { useRouter } from 'next/navigation'
import { ReactNode, useEffect } from 'react'

import { AdminPageSkeleton } from '@/components/Skeleton'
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
    return <AdminPageSkeleton />
  }

  // Chỉ cho phép các role khác 'user' truy cập (admin, moderator, v.v.)
  if (!isLogin || user?.role === 'user' || !user?.role) {
    return null
  }

  return children
}

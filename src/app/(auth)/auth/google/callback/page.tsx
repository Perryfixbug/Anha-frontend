'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'

import { PageLoader } from '@/components/Loader'
import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'

export default function GoogleAuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { fetchProfile } = useAuthContext()

  useEffect(() => {
    const finishGoogleLogin = async () => {
      if (searchParams.get('status') !== 'success') {
        toast.error('Google login failed. Please try again.')
        router.replace('/login')
        return
      }

      await fetchProfile()
      router.replace(ROUTES.HOME)
    }

    finishGoogleLogin()
  }, [fetchProfile, router, searchParams])

  return <PageLoader />
}

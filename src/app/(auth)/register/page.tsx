'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { authModel } from '@/services/models/authModel'
import { ROUTES } from '@/constants/routes'
import { API_URL } from '@/configs/api'

export default function RegisterPage() {
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const emailFromUrl = searchParams.get('email') ?? ''

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (emailFromUrl) {
      setEmail(decodeURIComponent(emailFromUrl))
    }
  }, [emailFromUrl])

  const handleFinalSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      const submitEmail = emailFromUrl || email
      if (!submitEmail) return
      setIsLoading(true)
      setError('')

      // Lấy phần trước dấu @ làm tên mặc định
      const name = submitEmail.split('@')[0]

      // 1. Gọi API Đăng ký thông qua authModel
      const [, registerErr] = await authModel.register(
        name,
        submitEmail,
        password,
      )

      if (registerErr) {
        setError(
          registerErr.message || 'Tạo tài khoản thất bại. Vui lòng thử lại.',
        )
        setIsLoading(false)
        return
      }

      // 2. Đăng ký thành công -> Gọi API Đăng nhập luôn
      const [, loginErr] = await authModel.login(submitEmail, password)

      setIsLoading(false)

      if (!loginErr) {
        // Đăng nhập thành công -> về trang chủ
        window.location.href = ROUTES.HOME
      } else {
        // Đăng ký thành công nhưng đăng nhập tự động lỗi -> vẫn về trang chủ kèm flag báo đăng ký thành công
        window.location.href = `${ROUTES.HOME}?registered=true`
      }
    },
    [email, emailFromUrl, password],
  )

  if (!mounted) return null

  const displayEmail = emailFromUrl || email

  const handleGoogleLogin = () => {
    if (!API_URL) {
      setError('Google login is not configured.')
      return
    }

    window.location.href = `${API_URL}/auth/google`
  }

  if (!displayEmail) {
    return (
      <div className="w-full bg-[#FCF8F3] flex items-center justify-center">
        <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
          <div className="w-full max-w-[400px]">
            <p className="text-[14px] text-gray-600 mb-4">
              Vui lòng nhập email trước trên trang đăng nhập để tạo tài khoản.
            </p>
            <Link
              className="inline-block w-full bg-brand-mint text-white py-3.5 font-bold hover:bg-brand-mint/90 transition-all rounded-full text-center text-sm"
              href="/login"
            >
              Đi tới Đăng nhập
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="w-full bg-[#FCF8F3] flex items-center justify-center">
      <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
        <div className="w-full max-w-[400px]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-[11px] rounded animate-in fade-in text-left">
              {error}
            </div>
          )}

          <div className="animate-in slide-in-from-right-4 duration-400 mb-2">
            <h1 className="text-[24px] font-bold text-brand-dark">
              Create a Password
            </h1>
            <div className="flex flex-col items-center mb-3 gap-1">
              <span className="text-[14px] text-gray-600 font-bold">
                {displayEmail}
              </span>
              <div className="flex gap-2 text-[13px]">
                <Link
                  className="text-brand-mint underline font-bold hover:opacity-80 transition-opacity"
                  href="/login"
                >
                  Use a Different Email
                </Link>
                <span className="text-gray-400">•</span>
                <Link
                  className="text-brand-mint underline font-bold hover:opacity-80 transition-opacity"
                  href="/forgot-password"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>
            <form onSubmit={handleFinalSubmit}>
              <div className="relative mb-3">
                <input
                  className="w-full px-4 py-3.5 pr-16 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white text-sm"
                  disabled={isLoading}
                  placeholder="Create Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  required
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-brand-mint font underline uppercase tracking-tighter"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <button
                className="w-full bg-brand-mint text-white py-3.5 font rounded-full mb-2 text-sm hover:scale-[1.01] transition-all disabled:bg-gray-400"
                disabled={isLoading}
                type="submit"
              >
                {isLoading ? 'Processing...' : 'Continue'}
              </button>
              <button
                className="w-full rounded-full border border-[#3A3A3A] bg-white py-3 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50"
                disabled={isLoading}
                type="button"
                onClick={handleGoogleLogin}
              >
                Continue with Google
              </button>
            </form>
          </div>

          <p className="text-[12px] text-black px-4 mt-2 leading-relaxed max-w-[360px] mx-auto opacity-70">
            By continuing, you agree to our{' '}
            <span className="underline cursor-pointer text-brand-mint font-medium">
              privacy policy
            </span>{' '}
            and{' '}
            <span className="underline cursor-pointer text-brand-mint font-medium">
              terms of use
            </span>
            .
          </p>
        </div>
      </main>
    </div>
  )
}

'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface AuthResponse {
  success?: boolean
  message?: string
  data?: unknown
  statusCode?: number
}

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

      const payload = {
        email: submitEmail,
        password,
        name: submitEmail.split('@')[0],
      }

      try {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          credentials: 'include',
        })

        const responseData = (await res
          .json()
          .catch(() => ({}))) as AuthResponse

        if (!res.ok) {
          throw new Error(
            (responseData.message as string) || 'Authentication failed',
          )
        }

        // Đăng ký thành công → đăng nhập luôn → trả về trang chủ
        const loginRes = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: submitEmail, password }),
          credentials: 'include',
        })
        if (loginRes.ok) {
          window.location.href = '/'
          return
        }
        // Login sau register lỗi vẫn chuyển về trang chủ, user có thể đăng nhập từ header
        window.location.href = '/?registered=1'
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Authentication failed')
      } finally {
        setIsLoading(false)
      }
    },
    [email, emailFromUrl, password],
  )

  if (!mounted) return null

  const displayEmail = emailFromUrl || email
  if (!displayEmail) {
    return (
      <div className="min-h-screen bg-[#FCF8F3] flex flex-col font-sans text-left">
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
    <div className="min-h-screen bg-[#FCF8F3] flex flex-col font-sans text-left">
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
              <Link
                className="text-brand-mint underline font-bold text-[13px] hover:opacity-80 transition-opacity"
                href="/login"
              >
                Use a Different Email
              </Link>
            </div>
            <form onSubmit={handleFinalSubmit}>
              <div className="relative mb-3">
                <input
                  className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white text-sm"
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

'use client'

import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { authModel } from '@/services/models/authModel'
import { ROUTES } from '@/constants/routes'

interface PasswordValidation {
  minLength: boolean
  hasUppercase: boolean
  hasLowercase: boolean
  hasNumber: boolean
}

const validatePassword = (password: string): PasswordValidation => {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  }
}

const isPasswordValid = (validation: PasswordValidation): boolean => {
  return Object.values(validation).every(Boolean)
}

export default function ResetPasswordPage() {
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const tokenFromUrl = searchParams.get('token') ?? ''
  const emailFromUrl = searchParams.get('email') ?? ''

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (tokenFromUrl && emailFromUrl) {
      setToken(tokenFromUrl)
      setEmail(decodeURIComponent(emailFromUrl))
    }
  }, [tokenFromUrl, emailFromUrl])

  const passwordValidation = validatePassword(newPassword)
  const isFormValid =
    isPasswordValid(passwordValidation) &&
    newPassword === confirmPassword &&
    newPassword.length > 0

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!token || !email) {
        setError(
          'Token hoặc email không hợp lệ. Vui lòng kiểm tra link reset password.',
        )
        return
      }

      if (!isFormValid) {
        setError('Mật khẩu không đáp ứng yêu cầu hoặc không khớp.')
        return
      }

      setIsLoading(true)
      setError('')

      const [, err] = await authModel.resetPassword(token, email, newPassword)

      setIsLoading(false)

      if (err) {
        setError(err.message || 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.')
        return
      }

      setSuccess(true)
      setTimeout(() => {
        window.location.href = ROUTES.LOGIN
      }, 2000)
    },
    [token, email, newPassword, isFormValid],
  )

  if (!mounted) return null

  if (!token || !email) {
    return (
      <div className="w-full bg-[#FCF8F3] flex items-center justify-center">
        <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
          <div className="w-full max-w-[400px]">
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-[11px] rounded">
              Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.
            </div>
            <Link
              className="inline-block w-full bg-brand-mint text-white py-3.5 font-bold hover:bg-brand-mint/90 transition-all rounded-full text-center text-sm"
              href={ROUTES.LOGIN}
            >
              Quay lại Đăng nhập
            </Link>
          </div>
        </main>
      </div>
    )
  }

  if (success) {
    return (
      <div className="w-full bg-[#FCF8F3] flex items-center justify-center">
        <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
          <div className="w-full max-w-[400px]">
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-[11px] rounded">
                ✓ Mật khẩu của bạn đã được đặt lại thành công!
              </div>
              <p className="text-[14px] text-gray-600 mb-4">
                Bạn sẽ được chuyển hướng đến trang đăng nhập...
              </p>
            </div>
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

          <div className="animate-in slide-in-from-right-4 duration-400">
            <h1 className="text-[24px] font-bold text-brand-dark mb-2">
              Create New Password
            </h1>
            <div className="flex flex-col items-center mb-6 gap-1">
              <span className="text-[14px] text-gray-600 font-bold">
                {email}
              </span>
              <Link
                className="text-brand-mint underline font-bold text-[13px] hover:opacity-80 transition-opacity"
                href={ROUTES.LOGIN}
              >
                Back to Sign In
              </Link>
            </div>

            <form onSubmit={handleSubmit}>
              {/* New Password Input */}
              <div className="relative mb-3">
                <input
                  className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white text-sm"
                  disabled={isLoading}
                  placeholder="New Password"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  required
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              {/* Confirm Password Input */}
              <div className="relative mb-4">
                <input
                  className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white text-sm"
                  disabled={isLoading}
                  placeholder="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  required
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-brand-mint font underline uppercase tracking-tighter"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              {/* Password Requirements */}
              <div
                className={`mb-4 p-3 border rounded text-left transition-colors ${
                  isPasswordValid(passwordValidation)
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <p className="text-[12px] font-bold text-gray-700 mb-2">
                  Password requirements:
                </p>
                <ul className="text-[11px] text-gray-600 space-y-1">
                  <li
                    className={
                      passwordValidation.minLength ? 'text-green-600' : ''
                    }
                  >
                    {passwordValidation.minLength ? '✓' : '○'} At least 8
                    characters
                  </li>
                  <li
                    className={
                      passwordValidation.hasUppercase ? 'text-green-600' : ''
                    }
                  >
                    {passwordValidation.hasUppercase ? '✓' : '○'} One uppercase
                    letter
                  </li>
                  <li
                    className={
                      passwordValidation.hasLowercase ? 'text-green-600' : ''
                    }
                  >
                    {passwordValidation.hasLowercase ? '✓' : '○'} One lowercase
                    letter
                  </li>
                  <li
                    className={
                      passwordValidation.hasNumber ? 'text-green-600' : ''
                    }
                  >
                    {passwordValidation.hasNumber ? '✓' : '○'} One number
                  </li>
                  {newPassword && confirmPassword && (
                    <li
                      className={
                        newPassword === confirmPassword
                          ? 'text-green-600'
                          : 'text-red-600'
                      }
                    >
                      {newPassword === confirmPassword ? '✓' : '✗'} Passwords
                      match
                    </li>
                  )}
                </ul>
              </div>

              <button
                className="w-full bg-brand-mint text-white py-3.5 font-bold rounded-full mb-2 text-sm hover:scale-[1.01] transition-all disabled:bg-gray-400 disabled:scale-100"
                disabled={isLoading || !isFormValid}
                type="submit"
              >
                {isLoading ? 'Resetting Password...' : 'Reset Password'}
              </button>
            </form>
          </div>

          <p className="text-[12px] text-black px-4 mt-6 leading-relaxed max-w-[360px] mx-auto opacity-70">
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

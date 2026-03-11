'use client'

import { useState, useEffect } from 'react'

// 1. CẬP NHẬT INTERFACE: Khớp chính xác với JSON có lồng "data" bên ngoài
interface AuthResponse {
  success?: boolean
  message?: string
  data?: {
    access_token?: string
  }
  statusCode?: number
}

export default function LoginPage() {
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'check_existence_dummy_pass' }),
      })

      let responseData: AuthResponse = {}
      try {
        responseData = (await res.json()) as AuthResponse
      } catch (p) {
        // ESLint Fix: Added comment to prevent empty block error
        console.warn('Response parsing ignored')
      }

      if (
        res.status === 500 ||
        res.status === 404 ||
        responseData.message?.toLowerCase().includes('not found')
      ) {
        setStep(2)
      } else {
        setStep(3)
      }
    } catch (err) {
      setStep(3)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const isRegister = step === 2
    const endpoint = isRegister ? '/auth/register' : '/auth/login'
    const payload = isRegister
      ? { email, password, name: email.split('@')[0] }
      : { email, password }

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const responseData = (await res.json()) as AuthResponse

      if (!res.ok) {
        throw new Error(responseData.message || 'Authentication failed')
      }

      if (isRegister) {
        const loginRes = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        const loginData = (await loginRes.json()) as AuthResponse

        const token = loginData.data?.access_token
        if (token) {
          localStorage.setItem('access_token', token)
          window.location.href = '/'
        } else {
          setStep(3)
          setError('Account created. Please login manually.')
        }
      } else {
        const token = responseData.data?.access_token
        if (token) {
          localStorage.setItem('access_token', token)
          window.location.href = '/'
        } else {
          setError('Server did not return a valid token structure.')
        }
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // ESLint Fix: Tránh nested ternary bằng cách tách logic label nút bấm
  const getSubmitButtonLabel = () => {
    if (isLoading) return 'Processing...'
    return step === 2 ? 'Continue' : 'Sign In'
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-[#FCF8F3] flex flex-col font-sans text-left">
      <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
        <div className="w-full max-w-[400px]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-[11px] rounded animate-in fade-in text-left">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <h1 className="text-[22px] font-bold text-brand-dark mb-3 leading-tight mx-auto w-full">
                Enter your email address to sign in or to create an account
              </h1>
              <form onSubmit={handleCheckEmail}>
                <input
                  className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white mb-3 text-sm"
                  disabled={isLoading}
                  placeholder="Email Address"
                  type="email"
                  value={email}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button
                  className="w-full bg-brand-mint text-white py-3.5 font-bold hover:bg-brand-mint/90 transition-all rounded-full mb-3 text-sm disabled:bg-gray-400"
                  disabled={isLoading}
                  type="submit"
                >
                  {isLoading ? 'Checking...' : 'Continue'}
                </button>
              </form>
              <div className="relative mb-3">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-widest">
                  <span className="bg-[#FCF8F3] px-3 text-gray-400">Or</span>
                </div>
              </div>
              <button
                className="w-full bg-white border border-[#3A3A3A] py-3 rounded-full flex items-center justify-center gap-3 hover:bg-gray-50 transition-all mb-2"
                type="button"
              >
                <span className="font-medium text-sm text-gray-700">
                  Continue with Gmail
                </span>
              </button>
            </div>
          )}

          {(step === 2 || step === 3) && (
            <div className="animate-in slide-in-from-right-4 duration-400 mb-2">
              <h1 className="text-[24px] font-bold text-brand-dark">
                {step === 2 ? 'Create a Password' : 'Welcome Back!'}
              </h1>
              <div className="flex flex-col items-center mb-3 gap-1">
                <span className="text-[14px] text-gray-600 font-bold">
                  {email}
                </span>
                <button
                  className="text-brand-mint underline font-bold text-[13px] hover:opacity-80 transition-opacity"
                  type="button"
                  onClick={() => setStep(1)}
                >
                  Use a Different Email
                </button>
              </div>
              <form onSubmit={handleFinalSubmit}>
                <div className="relative mb-3">
                  <input
                    className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white text-sm"
                    disabled={isLoading}
                    placeholder={
                      step === 2 ? 'Create Password' : 'Enter password'
                    }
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
                >
                  {getSubmitButtonLabel()}
                </button>
              </form>
            </div>
          )}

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

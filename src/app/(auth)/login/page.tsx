'use client'

import { useState } from 'react'

export default function LoginPage() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleCheckEmail = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    if (email === 'admin@gmail.com') {
      setStep(3)
    } else {
      setStep(2)
    }
  }

  return (
    <div className="min-h-screen bg-[#FCF8F3] flex flex-col font-sans">
      <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
        <div className="w-full max-w-[400px]">
          {/* STEP 1: NHẬP EMAIL */}
          {step === 1 && (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <h1 className="text-[22px] font-bold text-brand-dark mb-3 leading-tight mx-auto w-full">
                Enter your email address to sign in or to create an account
              </h1>
              <form onSubmit={handleCheckEmail}>
                <input
                  className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white mb-3 text-sm"
                  placeholder="Email Address"
                  type="email"
                  value={email}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button
                  className="w-full bg-brand-mint text-white py-3.5 font-bold hover:bg-brand-mint/90 transition-all rounded-full mb-3 text-sm"
                  type="submit"
                >
                  Continue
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
              <button className="w-full bg-white border border-[#3A3A3A] py-3 rounded-full flex items-center justify-center gap-3 hover:bg-gray-50 transition-all mb-2">
                <svg height="20" viewBox="0 0 24 24" width="20">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                <span className="font-medium text-sm text-gray-700">
                  Continue with Gmail
                </span>
              </button>
            </div>
          )}

          {/* STEP 2 & 3: TẠO MẬT KHẨU / ĐĂNG NHẬP */}
          {(step === 2 || step === 3) && (
            <div className="animate-in slide-in-from-right-4 duration-400 mb-2">
              <h1 className="text-[24px] font-bold text-brand-dark">
                {step === 2 ? 'Create a Password' : 'Welcome Back!'}
              </h1>

              {/* ĐÃ SỬA: Email và nút chuyển đổi nằm dọc */}
              <div className="flex flex-col items-center mb-3 gap-1">
                <span className="text-[14px] text-gray-600 font-bold">
                  {email}
                </span>
                <button
                  className="text-brand-mint underline font-bold text-[13px] hover:opacity-80 transition-opacity"
                  onClick={() => setStep(1)}
                >
                  Use a Different Email
                </button>
              </div>

              <div className="relative mb-3">
                <input
                  className="w-full px-4 py-3.5 border border-[#3A3A3A] rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-mint bg-white text-sm"
                  placeholder={
                    step === 2 ? 'Create Password' : 'Enter password'
                  }
                  type={showPassword ? 'text' : 'password'}
                />
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-brand-mint font underline uppercase tracking-tighter"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <button className="w-full bg-brand-mint text-white py-3.5 font rounded-full mb-2 text-sm hover:scale-[1.01] transition-all">
                {step === 2 ? 'Continue' : 'Sign In'}
              </button>
            </div>
          )}

          {/* CHÍNH SÁCH CHUNG */}
          <p className="text-[12px] text-black px-4 mt-2 leading-relaxed max-w-[360px] mx-auto">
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

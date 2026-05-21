'use client'

import Link from 'next/link'
import { useState } from 'react'
import { authModel } from '@/services/models/authModel'
import { toast } from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const [data, error] = await authModel.forgotPassword(email)
    if (error) {
      if (error)
        toast.error(error.message || 'Failed to send reset password email')
    } else {
      toast.success(String(data))
      setEmail('')
    }
  }

  return (
    <div className="w-full bg-[#FCF8F3] flex items-center justify-center">
      <main className="flex-grow flex items-center justify-center px-4 pb-20 text-center">
        <div className="w-full max-w-[400px]">
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <h1 className="text-[24px] font-bold text-brand-dark mb-2">
              Forgot Your Password?
            </h1>
            <p className="text-[14px] text-gray-600 mb-6">
              Enter your email address and we'll send you a email to reset your
              password.
            </p>

            <div>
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
                onClick={handleSubmit}
              >
                Send Email
              </button>
            </div>

            <Link
              className="text-brand-mint underline font-bold text-[13px] hover:opacity-80 transition-opacity inline-block mt-2"
              href="/login"
            >
              Back to Sign In
            </Link>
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

'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  isDangerous?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
  onConfirm,
  onCancel,
  isLoading = false,
}: ConfirmDialogProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
      return () => {
        document.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = 'auto'
      }
    }
  }, [isOpen, onCancel])

  if (!isOpen || !mounted) return null

  return createPortal(
    <>
      {/* Backdrop: Nền mờ + Né Navbar (top: 80px) */}
      <div
        className="fixed left-0 right-0 bottom-0 bg-stone-900/30 backdrop-blur-[2px] z-[9998] transition-opacity pointer-events-auto"
        style={{ top: '80px' }}
        onClick={onCancel}
      />

      {/* Dialog: Căn giữa TRONG VÙNG TỐI */}
      <div 
        className="fixed left-0 right-0 bottom-0 flex items-center justify-center p-4 pointer-events-none z-[9999]"
        style={{ top: '80px' }}
      >
        <div
          className="bg-[#FCFCFA] rounded-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] max-w-[480px] w-full p-6 sm:p-8 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header & Body */}
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-medium text-stone-800 mb-4">
              {title}
            </h2>
            <p className="text-base text-stone-500 leading-relaxed">
              {message}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
            <button
              className="px-6 py-3 rounded-lg text-stone-500 text-base font-medium hover:bg-stone-100 hover:text-stone-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onCancel}
              disabled={isLoading}
            >
              {cancelText}
            </button>

            <button
              className={`px-6 py-3 rounded-lg text-white text-base font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isDangerous
                  ? 'bg-stone-800 hover:bg-stone-900' // Đã chuyển sang tone Đen/Xám đậm
                  : 'bg-[#517664] hover:bg-[#436253]' // Màu xanh rêu cho các Confirm bình thường
              }`}
              onClick={onConfirm}
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  )
}
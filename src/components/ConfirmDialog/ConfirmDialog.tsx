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
      {/* Backdrop */}
      <button
        aria-label="Đóng hộp thoại"
        className="fixed left-0 right-0 bottom-0 w-full border-none outline-none cursor-default bg-stone-900/30 backdrop-blur-[2px] z-[9998] transition-opacity pointer-events-auto"
        style={{ top: '80px' }}
        type="button"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div
        className="fixed left-0 right-0 bottom-0 flex items-center justify-center p-4 pointer-events-none z-[9999]"
        style={{ top: '80px' }}
      >
        <div
          aria-labelledby="dialog-title"
          aria-modal="true"
          className="bg-[#FCFCFA] rounded-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] max-w-[480px] w-full p-6 sm:p-8 pointer-events-auto"
          role="dialog"
        >
          {/* Header & Body */}
          <div className="text-center sm:text-left">
            <h2
              className="text-2xl font-medium text-stone-800 mb-4"
              id="dialog-title"
            >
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
              disabled={isLoading}
              type="button"
              onClick={onCancel}
            >
              {cancelText}
            </button>

            <button
              className={`px-6 py-3 rounded-lg text-white text-base font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isDangerous
                  ? 'bg-stone-800 hover:bg-stone-900'
                  : 'bg-[#517664] hover:bg-[#436253]'
              }`}
              disabled={isLoading}
              type="button"
              onClick={onConfirm}
            >
              {isLoading ? 'Processing...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  )
}

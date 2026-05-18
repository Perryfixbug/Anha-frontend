'use client'

import Link from 'next/link'
import StarRating from '@/components/StarRating/StarRating'

export default function WriteReviewForm({
  open,
  isLogin,
  onClose,
  rating,
  onChangeRating,
  text,
  onChangeText,
  onSubmit,
  submitting,
  hideRating = false,
  title,
}: {
  open: boolean
  isLogin: boolean
  onClose: () => void
  rating: number
  onChangeRating: (value: number) => void
  text: string
  onChangeText: (value: string) => void
  onSubmit: () => Promise<void>
  submitting: boolean
  hideRating?: boolean
  title?: string
}) {
  if (!open) return null

  return (
    <div className="border-t border-gray-200 pt-6">
      <div className="mb-10 rounded-md border border-gray-200 bg-white p-5 shadow-sm">
        {!isLogin ? (
          <p className="text-sm text-gray-600">
            Bạn cần đăng nhập để viết review.{' '}
            <Link
              className="text-brand-mint font-semibold underline"
              href="/login"
            >
              Đăng nhập ngay
            </Link>
          </p>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault()
              await onSubmit()
            }}
          >
            {title && <p className="sr-only">{title}</p>}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Viết review cho sản phẩm này
                </p>
                <p className="text-xs text-gray-500">
                  Đánh giá từ 1 đến 5 sao và chia sẻ trải nghiệm của bạn.
                </p>
              </div>
              <button
                className="text-xs text-gray-400 hover:text-gray-600"
                type="button"
                onClick={onClose}
              >
                Đóng
              </button>
            </div>

            <div className={hideRating ? 'hidden' : 'flex items-center gap-3'}>
              <StarRating rating={rating} />
              <select
                className="border border-gray-300 rounded px-2 py-1 text-sm"
                value={rating}
                onChange={(e) => onChangeRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} sao
                  </option>
                ))}
              </select>
            </div>

            <textarea
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-mint focus:border-brand-mint resize-none"
              placeholder="Chia sẻ cảm nhận của bạn về chất lượng, thiết kế, độ thoải mái..."
              rows={3}
              value={text}
              required
              onChange={(e) => onChangeText(e.target.value)}
            />

            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                type="button"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                className="px-5 py-2 text-sm rounded bg-brand-mint text-white font-semibold hover:bg-brand-mint/90 disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={submitting || !text.trim()}
                type="submit"
              >
                {submitting ? 'Đang gửi...' : 'Gửi review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

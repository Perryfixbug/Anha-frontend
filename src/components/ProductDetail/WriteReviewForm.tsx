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

  const formTitle = hideRating
    ? 'Thêm đánh giá bổ sung'
    : title || 'Viết review cho sản phẩm này'

  return (
    <div className="border-t border-gray-200 bg-[#FCFAF6] px-10 py-10">
      <div className="mx-auto max-w-7xl rounded-md border border-[#E7D6C4] bg-white p-6 shadow-sm sm:p-8">
        {!isLogin ? (
          <p className="text-sm leading-6 text-gray-600">
            Bạn cần đăng nhập để viết review.{' '}
            <Link
              className="font-semibold text-brand-mint underline"
              href="/login"
            >
              Đăng nhập ngay
            </Link>
          </p>
        ) : (
          <form
            className="space-y-5"
            onSubmit={async (e) => {
              e.preventDefault()
              await onSubmit()
            }}
          >
            <div className="flex flex-col gap-4 border-b border-[#E7D6C4] pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xl font-serif text-gray-900">{formTitle}</p>
                <p className="mt-1 text-sm text-gray-500">
                  Chia sẻ trải nghiệm thực tế của bạn để giúp người mua sau chọn
                  đúng sản phẩm hơn.
                </p>
              </div>
              <button
                className="self-start rounded-full px-3 py-1 text-sm font-semibold text-gray-500 transition hover:bg-[#FCFAF6] hover:text-brand-mint"
                type="button"
                onClick={onClose}
              >
                Đóng
              </button>
            </div>

            {!hideRating && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Chấm điểm trải nghiệm
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <StarRating rating={rating} />
                    <span className="text-sm font-semibold text-[#704635]">
                      {rating}/5
                    </span>
                  </div>
                </div>
                <select
                  className="h-10 rounded-md border border-[#E7D6C4] bg-white px-3 text-sm font-semibold text-gray-800 outline-none transition focus:border-brand-mint"
                  value={rating}
                  onChange={(e) => onChangeRating(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {value} sao
                    </option>
                  ))}
                </select>
              </div>
            )}

            <textarea
              className="min-h-[132px] w-full resize-none rounded-md border border-[#E7D6C4] bg-[#FFFCF8] px-4 py-3 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-mint focus:bg-white"
              placeholder="Chia sẻ cảm nhận của bạn về chất lượng, thiết kế, độ thoải mái..."
              rows={4}
              value={text}
              required
              onChange={(e) => onChangeText(e.target.value)}
            />

            <div className="flex flex-col-reverse gap-3 border-t border-[#E7D6C4] pt-5 sm:flex-row sm:justify-end">
              <button
                className="h-11 rounded-md border border-[#E7D6C4] px-5 text-sm font-semibold text-[#704635] transition hover:bg-[#FCFAF6]"
                type="button"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                className="h-11 rounded-md bg-brand-mint px-6 text-sm font-semibold text-white transition hover:bg-brand-mint/90 disabled:cursor-not-allowed disabled:opacity-60"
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

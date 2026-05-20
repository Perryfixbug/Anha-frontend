'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import StarRating from '@/components/StarRating/StarRating'

type CommentUser = { id?: string; name?: string; avatar_url?: string }
type Comment = {
  id: string
  content: string
  createdAt?: string
  editedAt?: string | null
  type?: string
  user?: CommentUser
  rate?: { value?: number; score?: number }
  updates?: Comment[]
}

type RatingBreakdownRow = {
  stars: number
  count: number
  percent: number
}

type ReviewDateSort = 'newest' | 'oldest'
type ReviewRatingFilter = 'all' | '5' | '4' | '3' | '2' | '1'

function canEditComment(comment: Comment) {
  if (!comment.createdAt) return false

  const editWindowMs =
    comment.type === 'product_update' ? 15 * 60 * 1000 : 60 * 60 * 1000

  return Date.now() - new Date(comment.createdAt).getTime() <= editWindowMs
}

function getCommentRating(comment: Comment) {
  return Math.round(Number(comment.rate?.value ?? comment.rate?.score ?? 0))
}

function getCommentCreatedTime(comment: Comment) {
  const createdAt = comment.createdAt
    ? new Date(comment.createdAt).getTime()
    : 0
  return Number.isFinite(createdAt) ? createdAt : 0
}

export default function ProductReviewsSection({
  isLogin,
  currentUserId,
  productRate,
  commentCount,
  comments,
  mockReviewPhotos,
  onClickWriteReview,
  editingCommentId,
  editText,
  onStartEdit,
  onCancelEdit,
  onChangeEditText,
  onSaveEdit,
  onDelete,
  savingEdit,
  deletingCommentId,
  ratingBreakdown,
  writeReviewLabel = 'Write a review',
  canWriteReview = true,
}: {
  isLogin: boolean
  currentUserId?: string
  productRate?: string | number
  commentCount: number
  comments: Comment[]
  mockReviewPhotos: string[]
  onClickWriteReview: () => void
  editingCommentId: string | null
  editText: string
  onStartEdit: (id: string, content: string) => void
  onCancelEdit: () => void
  onChangeEditText: (value: string) => void
  onSaveEdit: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  savingEdit: boolean
  deletingCommentId: string | null
  ratingBreakdown?: RatingBreakdownRow[]
  writeReviewLabel?: string
  canWriteReview?: boolean
}) {
  const [ratingFilter, setRatingFilter] = useState<ReviewRatingFilter>('all')
  const [dateSort, setDateSort] = useState<ReviewDateSort>('newest')

  const rows =
    ratingBreakdown ||
    [5, 4, 3, 2, 1].map((stars) => ({
      count: comments.filter(
        (comment) =>
          Math.round(
            Number(comment.rate?.value ?? comment.rate?.score ?? 0),
          ) === stars,
      ).length,
      percent: commentCount
        ? (comments.filter(
            (comment) =>
              Math.round(
                Number(comment.rate?.value ?? comment.rate?.score ?? 0),
              ) === stars,
          ).length /
            commentCount) *
          100
        : 0,
      stars,
    }))

  const filteredComments = useMemo(() => {
    const nextComments = comments.filter((comment) => {
      if (ratingFilter === 'all') return true
      return getCommentRating(comment) === Number(ratingFilter)
    })

    return [...nextComments].sort((first, second) => {
      const firstTime = getCommentCreatedTime(first)
      const secondTime = getCommentCreatedTime(second)
      return dateSort === 'newest'
        ? secondTime - firstTime
        : firstTime - secondTime
    })
  }, [comments, dateSort, ratingFilter])

  return (
    <section
      className="bg-[#FCFAF6] border-t border-gray-200 text-gray-800"
      id="reviews"
    >
      <div className="max-w-7xl mx-auto px-10 py-16">
        <h2 className="text-3xl md:text-4xl text-center font-serif text-gray-900 mb-12">
          Customer Reviews
        </h2>

        <div className="flex flex-col md:flex-row justify-center items-center gap-10 md:gap-14 mb-16">
          <div className="flex flex-col items-center justify-center md:border-r border-gray-300 md:pr-14">
            <div className="flex items-center gap-3">
              <StarRating rating={Number(productRate) || 0} />
              <span className="text-gray-900 font-medium text-sm">
                {productRate
                  ? `${Number(productRate).toFixed(2)} out of 5`
                  : 'No rating yet'}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {commentCount > 0
                ? `Based on ${commentCount} review(s)`
                : 'Be the first to review this product'}
            </p>
          </div>

          <div className="flex flex-col gap-2 md:border-r border-gray-300 md:pr-14">
            {rows.map((row) => (
              <div key={row.stars} className="flex items-center gap-3">
                <StarRating rating={row.stars} />
                <div className="w-24 md:w-32 h-[8px] bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gray-800 rounded-full"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-6 text-sm text-gray-800 font-medium">
                  {row.count}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center">
            <button
              className="bg-brand-mint text-white text-base font-semibold px-8 py-3 rounded-sm hover:bg-brand-mint/90 transition shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canWriteReview}
              type="button"
              onClick={onClickWriteReview}
            >
              {writeReviewLabel}
            </button>
            {!canWriteReview && (
              <p className="mt-2 max-w-[220px] text-center text-xs text-gray-500">
                Complete a purchase to review this product.
              </p>
            )}
          </div>
        </div>

        <div className="relative mb-16 px-8">
          <button className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow border border-gray-100 flex items-center justify-center text-gray-600 hover:text-brand-mint z-10">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M15 19l-7-7 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>

          <div className="flex gap-4 overflow-x-auto justify-center hide-scrollbar">
            {mockReviewPhotos.map((img, i) => (
              <div
                key={i}
                className="relative w-[120px] h-[120px] md:w-[140px] md:h-[140px] flex-shrink-0 rounded bg-gray-100 overflow-hidden"
              >
                <img
                  alt="Customer review" // Đã sửa lỗi ESLint (bỏ chữ photo)
                  className="w-full h-full object-cover opacity-80 hover:opacity-100 transition"
                  src={img}
                />
              </div>
            ))}
          </div>

          <button className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow border border-gray-100 flex items-center justify-center text-gray-600 hover:text-brand-mint z-10">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-gray-800">
              {filteredComments.length} review(s)
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label="Filter reviews by rating"
                className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-800 outline-none transition focus:border-brand-mint"
                value={ratingFilter}
                onChange={(event) =>
                  setRatingFilter(event.target.value as ReviewRatingFilter)
                }
              >
                <option value="all">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
              <select
                aria-label="Sort reviews by date"
                className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-800 outline-none transition focus:border-brand-mint"
                value={dateSort}
                onChange={(event) =>
                  setDateSort(event.target.value as ReviewDateSort)
                }
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {!isLogin ? (
            <div className="rounded-md bg-white border border-gray-200 p-5 text-sm text-gray-600">
              Để xem các review, bạn cần đăng nhập.{' '}
              <Link
                className="text-brand-mint font-semibold underline"
                href="/login"
              >
                Đăng nhập ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredComments.length === 0 && (
                <div className="rounded-md border border-gray-200 bg-white p-5 text-sm text-gray-600">
                  No reviews match the selected filters.
                </div>
              )}

              {filteredComments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-md border border-[#E7D6C4] bg-white p-5 shadow-sm"
                  id={`review-${comment.id}`}
                >
                  <div className="flex justify-between items-start gap-4 border-b border-[#F0E1D2] pb-4">
                    <div>
                      <div className="flex gap-0.5 mb-3">
                        <StarRating
                          rating={Number(
                            comment.rate?.value ?? comment.rate?.score ?? 5,
                          )}
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#F4DFC6] overflow-hidden relative flex-shrink-0 ring-1 ring-[#E7D6C4]">
                          {comment.user?.avatar_url ? (
                            <img
                              alt={comment.user.name || 'Avatar'}
                              className="w-full h-full object-cover"
                              src={comment.user.avatar_url}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] font-semibold text-gray-600">
                              {comment.user?.name?.charAt(0)?.toUpperCase() ||
                                '?'}
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-sm text-gray-900">
                          {comment.user?.name || 'Anonymous'}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="rounded-full bg-[#FFFCF8] px-3 py-1 text-xs font-semibold text-[#8A6A58]">
                        {comment.createdAt
                          ? new Date(comment.createdAt).toLocaleDateString()
                          : ''}
                      </span>
                      {currentUserId &&
                        comment.user?.id === currentUserId &&
                        canEditComment(comment) && (
                          <button
                            className="text-xs font-semibold text-brand-mint hover:underline"
                            type="button"
                            onClick={() =>
                              onStartEdit(comment.id, comment.content)
                            }
                          >
                            Sửa
                          </button>
                        )}
                    </div>
                  </div>

                  {editingCommentId === comment.id ? (
                    <form
                      className="mt-2 space-y-3"
                      onSubmit={async (e) => {
                        e.preventDefault()
                        await onSaveEdit(comment.id)
                      }}
                    >
                      <textarea
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-mint focus:border-brand-mint resize-none"
                        rows={3}
                        value={editText}
                        required
                        onChange={(e) => onChangeEditText(e.target.value)}
                      />
                      <div className="flex justify-end gap-3">
                        <button
                          className="hidden px-4 py-2 text-sm rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                          disabled={deletingCommentId === comment.id}
                          type="button"
                          onClick={async () => onDelete(comment.id)}
                        >
                          {deletingCommentId === comment.id
                            ? 'Đang xóa...'
                            : 'Xóa'}
                        </button>
                        <button
                          className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                          type="button"
                          onClick={onCancelEdit}
                        >
                          Hủy
                        </button>
                        <button
                          className="px-5 py-2 text-sm rounded bg-brand-mint text-white font-semibold hover:bg-brand-mint/90 disabled:opacity-60 disabled:cursor-not-allowed"
                          disabled={savingEdit || !editText.trim()}
                          type="submit"
                        >
                          {savingEdit ? 'Đang lưu...' : 'Lưu'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="mt-4 text-sm leading-6 text-gray-800">
                        {comment.content}
                      </p>
                      {comment.editedAt && (
                        <p className="mt-2 text-xs text-gray-400">
                          ÄÃ£ chá»‰nh sá»­a
                        </p>
                      )}
                      {comment.updates && comment.updates.length > 0 && (
                        <div className="mt-5 space-y-4 rounded-md border border-[#F0E1D2] bg-[#FFFCF8] p-4">
                          {comment.updates.map((update) => (
                            <div key={update.id}>
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-brand-mint">
                                  ÄÃ¡nh giÃ¡ bá»• sung
                                </p>
                                <span className="text-xs text-gray-400">
                                  {update.createdAt
                                    ? new Date(
                                        update.createdAt,
                                      ).toLocaleDateString()
                                    : ''}
                                </span>
                              </div>
                              <p className="mt-2 text-sm text-gray-800">
                                {update.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-center items-center gap-3 mt-12 text-sm text-gray-500 font-medium">
            <button className="text-gray-900 font-bold px-1 hover:text-brand-mint">
              1
            </button>
            <button className="px-1 hover:text-brand-mint">2</button>
            <button className="px-1 hover:text-brand-mint">3</button>
            <button className="px-1 hover:text-brand-mint">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
            <button className="px-1 hover:text-brand-mint">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M13 5l7 7-7 7M5 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { roomModel } from '@/services/models/roomsetModel'
import { productModel } from '@/services/models/productModel'
import client from '@/services/request/client'
import { useAuthContext } from '@/context/auth'
import ProductGallery from '@/components/ProductDetail/ProductGallery'
import SimilarProductsSection from '@/components/ProductDetail/SimilarProductsSection'
import ProductReviewsSection from '@/components/ProductDetail/ProductReviewsSection'
import WriteReviewForm from '@/components/ProductDetail/WriteReviewForm'
import { ProductDetailSkeleton } from '@/components/Skeleton'
import { ROUTES } from '@/constants/routes'
import { Product } from '@/types'
import { RoomSet, RoomType } from '@/types/model/roomset'
import RoomDetailBreadcrumb from '@/components/RoomDetail/RoomDetailBreadcrumb'
import RoomInfoPanel from '@/components/RoomDetail/RoomInfoPanel'
import { extractPaginationItems } from '@/utils/pagination-response'

const ROOM_TYPE_BY_SLUG: Record<string, RoomType> = {
  'living-room': RoomType.LIVING_ROOM,
  bedroom: RoomType.BED_ROOM,
  'bed-room': RoomType.BED_ROOM,
  'dining-room': RoomType.DINING_ROOM,
  'home-office': RoomType.HOME_OFFICE,
}

function getGalleryImages(room?: RoomSet | null): string[] {
  if (!room) return []
  if (room.images?.length) {
    return [...room.images].map((img) => img.image_url)
  }
  return []
}

export default function RoomDetailPage() {
  const params = useParams()
  const router = useRouter()
  const public_id = params?.public_id as string

  const { isLogin, user } = useAuthContext()

  const [room, setRoom] = useState<RoomSet | null>(null)
  const [similarProducts, setSimilarProducts] = useState<Product[]>([])
  const [comments, setComments] = useState<any[]>([])
  const [isWritingReview, setIsWritingReview] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [submittingReview, setSubmittingReview] = useState(false)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(
    null,
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [descriptionOpen, setDescriptionOpen] = useState(true)
  const [weightOpen, setWeightOpen] = useState(false)
  const [shippingOpen, setShippingOpen] = useState(false)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (!public_id) return

    const load = async () => {
      setLoading(true)
      setError(null)

      const [data, err] = await roomModel.getOne(public_id)
      if (err || !data) {
        const roomType =
          ROOM_TYPE_BY_SLUG[decodeURIComponent(public_id).toLowerCase()]

        if (roomType) {
          router.replace(`${ROUTES.ROOMS}?type=${encodeURIComponent(roomType)}`)
          return
        }

        setError(err?.message || 'Failed to load room')
        setRoom(null)
        setSimilarProducts([])
        setLoading(false)
        return
      }

      setRoom(data)
      setLoading(false)

      const [productList] = await productModel.getAll({
        limit: 50,
        order: 'DESC',
      })

      const allProducts = extractPaginationItems<Product>(productList)

      if (allProducts.length === 0) {
        setSimilarProducts([])
        return
      }

      const includedIds = new Set(
        (data.products || [])
          .map((item) => item?.product?.id)
          .filter((id): id is string => Boolean(id)),
      )

      const candidates = allProducts.filter(
        (product) => product?.id && !includedIds.has(product.id),
      )

      const source = candidates.length > 0 ? candidates : allProducts
      const randomized = [...source].sort(() => Math.random() - 0.5)
      setSimilarProducts(randomized.slice(0, 4))
    }

    load()
  }, [public_id, router])

  useEffect(() => {
    const fetchComments = async () => {
      if (!room || !isLogin) {
        setComments([])
        return
      }

      try {
        const [commentData] = await client.get('/comments', {
          type: 'room',
          refId: String(room.id),
        })
        if (Array.isArray(commentData)) {
          setComments(commentData)
        } else {
          setComments([])
        }
      } catch {
        setComments([])
      }
    }

    fetchComments()
  }, [room, isLogin])

  const galleryImages = useMemo(() => getGalleryImages(room), [room])

  useEffect(() => {
    if (galleryImages.length > 0) {
      setActiveImageIndex(0)
    }
  }, [galleryImages])

  if (loading) {
    return <ProductDetailSkeleton />
  }

  if (error || !room) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[#FCFAF6]">
        <p className="text-red-500 font-medium">{error || 'Room not found'}</p>
        <Link
          className="text-sm font-semibold text-white bg-brand-mint px-4 py-2 rounded-full hover:bg-brand-mint/90"
          href={ROUTES.ROOMS}
        >
          Back to rooms
        </Link>
      </div>
    )
  }

  return (
    <main className="bg-[#FCFAF6] min-h-screen">
      <div className="max-w-7xl mx-auto px-10 py-10">
        <RoomDetailBreadcrumb
          roomName={room.name}
          roomTypeSlug={room.room_type}
          roomTypeLabel={room.room_type}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-4">
          <ProductGallery
            activeIndex={activeImageIndex}
            images={galleryImages}
            productName={room.name}
            onChangeIndex={setActiveImageIndex}
          />

          <div className="w-full">
            <RoomInfoPanel
              quantity={quantity}
              room={room}
              setQuantity={(updater) => setQuantity(updater)}
            />

            <div className="mt-8 border-t border-gray-200">
              <div className="border-b border-gray-200">
                <button
                  className="w-full flex items-center justify-between text-sm md:text-base font-semibold text-brand-dark py-4 cursor-pointer hover:text-brand-mint"
                  type="button"
                  onClick={() => setDescriptionOpen((v) => !v)}
                >
                  <span>Description</span>
                  <span
                    className={`inline-block transform transition-transform duration-200 ${
                      descriptionOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M19 9l-7 7-7-7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </span>
                </button>
                {descriptionOpen && (
                  <p className="pb-4 px-0 text-sm md:text-[15px] text-gray-700 leading-relaxed">
                    {room.description ||
                      'Designed for comfort and style, this room set blends seamlessly into modern living spaces.'}
                  </p>
                )}
              </div>

              <div className="border-b border-gray-200">
                <button
                  className="w-full flex items-center justify-between text-sm md:text-base font-semibold text-brand-dark py-4 cursor-pointer hover:text-brand-mint"
                  type="button"
                  onClick={() => setWeightOpen((v) => !v)}
                >
                  <span>Weight And Dimentions</span>
                  <span
                    className={`inline-block transform transition-transform duration-200 ${
                      weightOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M19 9l-7 7-7-7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </span>
                </button>
                {weightOpen && (
                  <div className="pb-4 px-0 text-sm md:text-[15px] text-gray-700 space-y-1 leading-relaxed">
                    <p>
                      Layout: Suitable for {room.room_type.replace('_', ' ')}
                    </p>
                    <p>Pieces included: {(room.products || []).length}</p>
                    <p>
                      Condition: {room.available ? 'Available' : 'Out of stock'}
                    </p>
                  </div>
                )}
              </div>

              <div className="border-b border-gray-200">
                <button
                  className="w-full flex items-center justify-between text-sm md:text-base font-semibold text-brand-dark py-4 cursor-pointer hover:text-brand-mint"
                  type="button"
                  onClick={() => setShippingOpen((v) => !v)}
                >
                  <span>Shipping And Warranty</span>
                  <span
                    className={`inline-block transform transition-transform duration-200 ${
                      shippingOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M19 9l-7 7-7-7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </span>
                </button>
                {shippingOpen && (
                  <div className="pb-4 px-0 text-sm md:text-[15px] text-gray-700 space-y-1 leading-relaxed">
                    <p>Free shipping for orders over 5.000.000 đ</p>
                    <p>Delivery time: 3 - 7 working days</p>
                    <p>Warranty: 2 years for manufacturing defects</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <SimilarProductsSection products={similarProducts} />

      <WriteReviewForm
        isLogin={isLogin}
        open={isWritingReview}
        rating={reviewRating}
        submitting={submittingReview}
        text={reviewText}
        onChangeRating={setReviewRating}
        onChangeText={setReviewText}
        onClose={() => setIsWritingReview(false)}
        onSubmit={async () => {
          if (!room || !user) return
          setSubmittingReview(true)
          try {
            const [created] = await client.post('/comments', {
              content: reviewText,
              type: 'room',
              refId: String(room.id),
            })
            if (created) {
              setComments((prev) => [created, ...prev])
              setReviewText('')
              setReviewRating(5)
              setIsWritingReview(false)
            }
          } finally {
            setSubmittingReview(false)
          }
        }}
      />

      <ProductReviewsSection
        commentCount={comments.length}
        comments={comments}
        currentPage={1}
        currentUserId={user?.id}
        deletingCommentId={deletingCommentId}
        editText={editText}
        editingCommentId={editingCommentId}
        isLogin={isLogin}
        mockReviewPhotos={[]}
        productRate={room.rate}
        savingEdit={savingEdit}
        totalPages={1}
        onCancelEdit={() => {
          setEditingCommentId(null)
          setEditText('')
        }}
        onChangeEditText={setEditText}
        onClickWriteReview={() => setIsWritingReview(true)}
        onDelete={async (commentId) => {
          const ok = window.confirm('Bạn có chắc muốn xóa review này không?')
          if (!ok) return
          setDeletingCommentId(commentId)
          try {
            const [res] = await client.delete(`/comments/${commentId}`)
            if (res) {
              setComments((prev) => prev.filter((c) => c.id !== commentId))
              setEditingCommentId(null)
              setEditText('')
            }
          } finally {
            setDeletingCommentId(null)
          }
        }}
        onPageChange={() => {}}
        onSaveEdit={async (commentId) => {
          if (!editText.trim()) return
          setSavingEdit(true)
          try {
            const [updated] = await client.put(`/comments/${commentId}`, {
              content: editText,
            })
            if (updated) {
              setComments((prev) =>
                prev.map((c) => (c.id === commentId ? updated : c)),
              )
              setEditingCommentId(null)
              setEditText('')
            }
          } finally {
            setSavingEdit(false)
          }
        }}
        onStartEdit={(commentId, content) => {
          setEditingCommentId(commentId)
          setEditText(content || '')
        }}
      />
    </main>
  )
}

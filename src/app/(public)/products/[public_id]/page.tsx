'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Product, Rate } from '@/types'
import client from '@/services/request/client'
import { productModel } from '@/services/models/productModel'
import { useAuthContext } from '@/context/auth'
import { orderModel } from '@/services/models/orderModel'
import ProductDetailBreadcrumb from '@/components/ProductDetail/ProductDetailBreadcrumb'
import ProductGallery from '@/components/ProductDetail/ProductGallery'
import ProductInfoPanel from '@/components/ProductDetail/ProductInfoPanel'
import SimilarProductsSection from '@/components/ProductDetail/SimilarProductsSection'
import ProductReviewsSection from '@/components/ProductDetail/ProductReviewsSection'
import WriteReviewForm from '@/components/ProductDetail/WriteReviewForm'
import { ProductDetailSkeleton } from '@/components/Skeleton'
import { ROUTES } from '@/constants/routes'
import { saveRecentlyViewedProduct } from '@/libs/helpers/recentlyViewedProductsStorage'

type ReviewComment = {
  id: string
  content: string
  createdAt?: string
  editedAt?: string | null
  type?: string
  user?: { id?: string; name?: string; avatar_url?: string }
  rate?: { value?: number }
  updates?: ReviewComment[]
}

function attachRatesToComments(comments: ReviewComment[], rates: Rate[]) {
  return comments.map((comment) => {
    const rate = rates.find((item) => item.user?.id === comment.user?.id)

    return {
      ...comment,
      rate: rate ? { value: rate.value } : comment.rate,
    }
  })
}

function getAverageRating(rates: Rate[], fallback?: number) {
  if (!rates.length) return Number(fallback) || 0

  const total = rates.reduce((sum, rate) => sum + Number(rate.value || 0), 0)
  return total / rates.length
}

function getRatingBreakdown(rates: Rate[]) {
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = rates.filter(
      (rate) => Math.round(Number(rate.value || 0)) === stars,
    ).length

    return {
      count,
      percent: rates.length ? (count / rates.length) * 100 : 0,
      stars,
    }
  })
}

function canAddFollowUp(comment?: ReviewComment) {
  if (!comment) return false

  const updates = comment.updates || []
  if (updates.length >= 3) return false
  if (!updates.length) return true

  const latestUpdate = [...updates].sort(
    (first, second) =>
      new Date(second.createdAt || 0).getTime() -
      new Date(first.createdAt || 0).getTime(),
  )[0]

  return (
    Date.now() - new Date(latestUpdate.createdAt || 0).getTime() >=
    30 * 24 * 60 * 60 * 1000
  )
}

function getWriteReviewLabel(currentUserReview?: ReviewComment) {
  if (!currentUserReview) return 'Write a review'
  return canAddFollowUp(currentUserReview)
    ? 'Add follow-up'
    : 'Follow-up locked'
}

function getGalleryImages(product?: Product | null): string[] {
  if (!product) return []
  if (product.images?.length) {
    return [...product.images].map((img) => img.image_url)
  }
  return product.image_url ? [product.image_url] : []
}

export default function ProductDetailPage() {
  const params = useParams()
  const public_id = params?.public_id as string

  const { isLogin, user } = useAuthContext()

  const [product, setProduct] = useState<Product | null>(null)
  const [similar, setSimilar] = useState<Product[]>([])
  const [comments, setComments] = useState<ReviewComment[]>([])
  const [rates, setRates] = useState<Rate[]>([])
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
  const [canReviewProduct, setCanReviewProduct] = useState(false)

  useEffect(() => {
    if (!isLogin || !public_id) return

    saveRecentlyViewedProduct(public_id)
  }, [isLogin, public_id])

  useEffect(() => {
    if (!public_id) return

    const load = async () => {
      setLoading(true)
      setError(null)

      const [data, err] = await productModel.getOne(public_id)
      if (err || !data) {
        setError(err?.message || 'Failed to load product')
        setProduct(null)
        setSimilar([])
        setLoading(false)
        return
      }

      setProduct(data)
      setLoading(false)

      // similar products (thay sau)
      const [listData] = await productModel.getAll({
        limit: 20,
        order: 'DESC',
        category: data.category?.name,
      })

      const allProducts: Product[] = listData?.data || []

      if (allProducts.length > 0) {
        const others = allProducts.filter((p) => p.id !== data.id)
        const randomized = [...others].sort(() => Math.random() - 0.5)
        setSimilar(randomized.slice(0, 4))
      } else {
        setSimilar([])
      }
    }

    load()
  }, [public_id])

  // Load comments chỉ khi đã đăng nhập (backend yêu cầu JWT)
  useEffect(() => {
    const fetchComments = async () => {
      if (!product || !isLogin) {
        setComments([])
        setRates([])
        return
      }

      try {
        const [[commentData], [rateData]] = await Promise.all([
          client.get('/comments', {
            type: 'product',
            refId: String(product.id),
          }),
          client.get('/rates', {
            productId: String(product.id),
          }),
        ])
        const nextRates = Array.isArray(rateData) ? (rateData as Rate[]) : []
        const nextComments = Array.isArray(commentData)
          ? (commentData as ReviewComment[])
          : []

        setRates(nextRates)
        if (nextComments.length > 0) {
          setComments(attachRatesToComments(nextComments, nextRates))
        } else {
          setComments([])
        }
      } catch {
        setComments([])
        setRates([])
      }
    }

    fetchComments()
  }, [product, isLogin])

  useEffect(() => {
    if (!product || !isLogin) {
      setCanReviewProduct(false)
      return
    }

    let mounted = true

    const checkReviewEligibility = async () => {
      const [orders] = await orderModel.getMyOrders()
      if (!mounted) return

      const hasCompletedPurchase = (orders || []).some((order) => {
        if (String(order.status || '').toLowerCase() !== 'done') return false

        return (order.items || []).some((item) => {
          if (item.product?.id === product.id) return true

          return (item.roomset?.products || []).some(
            (roomProduct) =>
              roomProduct.product?.id === product.id ||
              roomProduct.product_id === product.id,
          )
        })
      })

      setCanReviewProduct(hasCompletedPurchase)
    }

    checkReviewEligibility()

    return () => {
      mounted = false
    }
  }, [product, isLogin])

  const galleryImages = useMemo(() => getGalleryImages(product), [product])
  const averageRating = useMemo(
    () => getAverageRating(rates, product?.rate),
    [product?.rate, rates],
  )
  const ratingBreakdown = useMemo(() => getRatingBreakdown(rates), [rates])
  const currentUserReview = useMemo(
    () => comments.find((comment) => comment.user?.id === user?.id),
    [comments, user?.id],
  )
  const isWritingFollowUp = Boolean(currentUserReview)

  useEffect(() => {
    if (!comments.length || typeof window === 'undefined') return

    const targetId = window.location.hash.replace('#', '')
    if (!targetId) return

    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    })
  }, [comments])

  useEffect(() => {
    if (galleryImages.length > 0) {
      setActiveImageIndex(0)
    }
  }, [galleryImages])

  if (loading) {
    return <ProductDetailSkeleton />
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[#FCFAF6]">
        <p className="text-red-500 font-medium">
          {error || 'Product not found'}
        </p>
        <Link
          className="text-sm font-semibold text-white bg-brand-mint px-4 py-2 rounded-full hover:bg-brand-mint/90"
          href={ROUTES.HOME}
        >
          Back to home
        </Link>
      </div>
    )
  }

  return (
    <main className="bg-[#FCFAF6] min-h-screen">
      <div className="max-w-7xl mx-auto px-10 py-10">
        <ProductDetailBreadcrumb 
          productName={product.name} 
          productCategoryName={product.category?.name} 
          productCategorySlug={product.category?.slug} 
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-4">
          <ProductGallery
            activeIndex={activeImageIndex}
            images={galleryImages}
            productName={product.name}
            onChangeIndex={setActiveImageIndex}
          />

          <div className="w-full">
            <ProductInfoPanel
              product={product}
              quantity={quantity}
              setQuantity={(updater) => setQuantity(updater)}
            />

            {/* Accordions */}
            <div className="mt-8 border-t border-gray-200">
              {/* Description block */}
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
                    {product.description ||
                      'Designed for comfort and style, this piece blends seamlessly into any living space with its clean lines and cozy materials.'}
                  </p>
                )}
              </div>

              {/* Weight and dimensions block */}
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
                    <p>Dimensions: 80 x 75 x 90 cm</p>
                    <p>Weight: 18 kg</p>
                    <p>Material: {product.material || 'Fabric / Wood'}</p>
                  </div>
                )}
              </div>

              {/* Shipping block */}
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

      <SimilarProductsSection products={similar} />

      <WriteReviewForm
        hideRating={isWritingFollowUp}
        isLogin={isLogin}
        open={isWritingReview}
        rating={reviewRating}
        submitting={submittingReview}
        text={reviewText}
        title={
          isWritingFollowUp
            ? 'ThÃªm Ä‘Ã¡nh giÃ¡ bá»• sung'
            : 'Viáº¿t review cho sáº£n pháº©m nÃ y'
        }
        onChangeRating={setReviewRating}
        onChangeText={setReviewText}
        onClose={() => setIsWritingReview(false)}
        onSubmit={async () => {
          if (!product || !user) return
          if (currentUserReview && !canAddFollowUp(currentUserReview)) return
          setSubmittingReview(true)
          try {
            if (currentUserReview) {
              const [created] = await client.post('/comments', {
                content: reviewText,
                parentId: currentUserReview.id,
                type: 'product_update',
              })

              if (created) {
                setComments((prev) =>
                  prev.map((comment) =>
                    comment.id === currentUserReview.id
                      ? {
                          ...comment,
                          updates: [
                            ...(comment.updates || []),
                            created as ReviewComment,
                          ],
                        }
                      : comment,
                  ),
                )
                setReviewText('')
                setIsWritingReview(false)
              }
              return
            }

            const [rate] = await client.post('/rates', {
              productId: product.id,
              value: reviewRating,
            })

            const [created] = await client.post('/comments', {
              content: reviewText,
              type: 'product',
              refId: String(product.id),
              product: product.id,
            })
            if (created) {
              const nextRate = rate as Rate | undefined
              const nextRates = nextRate
                ? [
                    nextRate,
                    ...rates.filter(
                      (item) => item.user?.id !== nextRate.user?.id,
                    ),
                  ]
                : rates

              setRates(nextRates)
              setComments((prev) => {
                const nextComment = attachRatesToComments(
                  [created],
                  nextRates,
                )[0]
                const existingIndex = prev.findIndex(
                  (comment) => comment.id === nextComment.id,
                )

                if (existingIndex >= 0) {
                  return prev.map((comment, index) =>
                    index === existingIndex ? nextComment : comment,
                  )
                }

                return [nextComment, ...prev]
              })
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
        canWriteReview={Boolean(currentUserReview) || canReviewProduct}
        commentCount={comments.length}
        comments={comments}
        currentUserId={user?.id}
        deletingCommentId={deletingCommentId}
        editText={editText}
        editingCommentId={editingCommentId}
        isLogin={isLogin}
        mockReviewPhotos={[]}
        productRate={averageRating}
        ratingBreakdown={ratingBreakdown}
        savingEdit={savingEdit}
        writeReviewLabel={getWriteReviewLabel(currentUserReview)}
        onCancelEdit={() => {
          setEditingCommentId(null)
          setEditText('')
        }}
        onChangeEditText={setEditText}
        onClickWriteReview={() => {
          if (!currentUserReview && !canReviewProduct) return
          if (currentUserReview && !canAddFollowUp(currentUserReview)) return
          setIsWritingReview(true)
        }}
        onDelete={async (commentId) => {
          const ok = window.confirm('Bạn có chắc muốn xóa review này không?')
          if (!ok) return
          setDeletingCommentId(commentId)
          try {
            const [res] = await client.delete(`/comments/${commentId}`)
            if (res) {
              await client.delete(`/rates/product/${product.id}`)
              setComments((prev) => prev.filter((c) => c.id !== commentId))
              setRates((prev) =>
                prev.filter((rate) => rate.user?.id !== user?.id),
              )
              setEditingCommentId(null)
              setEditText('')
            }
          } finally {
            setDeletingCommentId(null)
          }
        }}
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

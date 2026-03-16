'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Product } from '@/types'
import client from '@/services/request/client'
import { productModel } from '@/services/models/productModel'
import { useAuthContext } from '@/context/auth'
import ProductDetailBreadcrumb from '@/components/ProductDetail/ProductDetailBreadcrumb'
import ProductGallery from '@/components/ProductDetail/ProductGallery'
import ProductInfoPanel from '@/components/ProductDetail/ProductInfoPanel'
import SimilarProductsSection from '@/components/ProductDetail/SimilarProductsSection'
import ProductReviewsSection from '@/components/ProductDetail/ProductReviewsSection'
import WriteReviewForm from '@/components/ProductDetail/WriteReviewForm'

const mockReviewPhotos = [
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1484100356142-db6ab6244067?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1505691723518-36a5ac3be353?auto=format&fit=crop&q=80&w=200',
]

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false
  const v = value as { id?: unknown }
  return typeof v.id === 'string' || typeof v.id === 'number'
}

function getGalleryImages(product?: Product | null): string[] {
  if (!product) return []
  if (product.images?.length) {
    return [...product.images]
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((img) => img.image_url)
  }
  return product.image_url ? [product.image_url] : []
}

export default function ProductDetailPage() {
  const params = useParams()
  const id = params?.id as string

  const { isLogin, user } = useAuthContext()

  const [product, setProduct] = useState<Product | null>(null)
  const [similar, setSimilar] = useState<Product[]>([])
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
    if (!id) return

    const load = async () => {
      try {
        setLoading(true)
        setError(null)

        const [data, err] = await productModel.getOne(id)
        if (err || !data) {
          setError(err?.message || 'Failed to load product')
          setProduct(null)
          setSimilar([])
          return
        }

        setProduct(data)

        const [listData] = await productModel.getAll({
          limit: 100,
          sortBy: 'id',
          order: 'DESC',
        } as any)

        // ĐÃ SỬA LỖI ESLINT: Thay thế toán tử 3 ngôi lồng nhau bằng if/else
        let rawList: unknown[] = []
        if (Array.isArray(listData)) {
          rawList = listData
        } else if (listData) {
          rawList = (listData as any).items ?? (listData as any).data ?? []
        }

        const allProducts: Product[] = rawList.filter(isProduct)

        if (allProducts.length > 0) {
          const others = allProducts.filter((p) => p.id !== data.id)
          const randomized = [...others].sort(() => Math.random() - 0.5)
          setSimilar(randomized.slice(0, 4))
        } else {
          setSimilar([])
        }
      } catch {
        setError('Failed to load product')
        setProduct(null)
        setSimilar([])
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  // Load comments chỉ khi đã đăng nhập (backend yêu cầu JWT)
  useEffect(() => {
    const fetchComments = async () => {
      if (!product || !isLogin) {
        setComments([])
        return
      }

      try {
        const [commentData] = await client.get('/comments', {
          type: 'product',
          refId: String(product.id),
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
  }, [product, isLogin])

  const galleryImages = useMemo(() => getGalleryImages(product), [product])

  useEffect(() => {
    if (galleryImages.length > 0) {
      setActiveImageIndex(0)
    }
  }, [galleryImages])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FCFAF6]">
        <p className="text-brand-dark font-medium">Loading product...</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[#FCFAF6]">
        <p className="text-red-500 font-medium">
          {error || 'Product not found'}
        </p>
        <Link
          className="text-sm font-semibold text-white bg-brand-mint px-4 py-2 rounded-full hover:bg-brand-mint/90"
          href="/products"
        >
          Back to products
        </Link>
      </div>
    )
  }

  return (
    <main className="bg-[#FCFAF6] min-h-screen">
      <div className="max-w-7xl mx-auto px-10 py-10">
        <ProductDetailBreadcrumb productName={product.name} />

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
        isLogin={isLogin}
        open={isWritingReview}
        rating={reviewRating}
        submitting={submittingReview}
        text={reviewText}
        onChangeRating={setReviewRating}
        onChangeText={setReviewText}
        onClose={() => setIsWritingReview(false)}
        onSubmit={async () => {
          if (!product || !user) return
          setSubmittingReview(true)
          try {
            await client.post('/rates', {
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
        currentUserId={user?.id}
        deletingCommentId={deletingCommentId}
        editText={editText}
        editingCommentId={editingCommentId}
        isLogin={isLogin}
        mockReviewPhotos={mockReviewPhotos}
        productRate={product.rate}
        savingEdit={savingEdit}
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

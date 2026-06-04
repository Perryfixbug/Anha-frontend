'use client'

import {
  ClipboardEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import Link from 'next/link'
import {
  Bot,
  BotMessageSquare,
  ImagePlus,
  Loader2,
  Send,
  X,
} from 'lucide-react'
import client from '@/services/request/client'
import { productModel } from '@/services/models/productModel'
import { roomSetModel } from '@/services/models/roomsetModel'
import { ROUTES } from '@/constants/routes'
import { formatPrice } from '@/utils/format-price'
import { useCart } from '@/context/cart'
import { useAuthContext } from '@/context/auth'
import { CartItemType, Product, ROLE, RoomSet } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

type AdvisorProduct = {
  id: string
  type?: 'product' | 'roomset'
  public_id: string
  name: string
  price: number
  material?: string
  size?: string
  category?: string
  roomType?: string
  image_url?: string
}

type AdvisorResponse = {
  answer: string
  actions?: AdvisorAction[]
  recommendations: {
    public_id: string
    reason: string
  }[]
  followUpQuestions: string[]
  products: AdvisorProduct[]
}

type AdvisorAction = {
  label: string
  href: string
  requiresAuth?: boolean
  roles?: ROLE[]
}

type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  imageUrl?: string
  response?: AdvisorResponse
}

const INITIAL_VISIBLE_MESSAGES = 10
const HISTORY_PAGE_SIZE = 10

function getAdvisorErrorMessage(message?: string) {
  if (!message) {
    return 'Mình chưa thể tư vấn lúc này. Bạn thử lại sau ít phút nhé.'
  }

  const normalizedMessage = message.toLowerCase()

  if (
    normalizedMessage.includes('429') ||
    normalizedMessage.includes('quota') ||
    normalizedMessage.includes('rate-limit') ||
    normalizedMessage.includes('rate limit')
  ) {
    return 'Dịch vụ AI đang tạm quá tải hoặc hết hạn mức. Bạn thử lại sau ít phút nhé.'
  }

  return message
}

const starterMessage: ChatMessage = {
  id: 'starter',
  role: 'assistant',
  text: 'Mình có thể tư vấn sản phẩm nội thất theo ngân sách, chất liệu, phòng và phong cách bạn muốn.',
}

function formatAssistantText(text: string) {
  return text
    .replace(/\s+(\d+\.\s+\*\*)/g, '\n$1')
    .replace(/\s+(\d+\.\s+)/g, '\n$1')
    .replace(/\*\*/g, '')
    .trim()
}

function renderAssistantText(text: string) {
  const formattedText = formatAssistantText(text)
  const lines = formattedText.split('\n').filter(Boolean)

  if (lines.length <= 1) return text

  return (
    <div className="space-y-3">
      {lines.map((line) => {
        const numberedMatch = line.match(/^(\d+)\.\s+([^:]+):?\s*(.*)$/)

        if (!numberedMatch) {
          return (
            <p key={line} className="leading-6">
              {line}
            </p>
          )
        }

        return (
          <div key={line} className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-beige text-xs font-bold text-[#704635]">
              {numberedMatch[1]}
            </span>
            <div className="min-w-0">
              <p className="font-bold text-[#704635]">{numberedMatch[2]}</p>
              {numberedMatch[3] && (
                <p className="mt-1 leading-6 text-brand-gray">
                  {numberedMatch[3]}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function compactText(text: string, maxLength = 260) {
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
}

function buildAdvisorContext(messages: ChatMessage[]) {
  const contextMessages = messages
    .filter((message) => message.id !== starterMessage.id)
    .slice(-6)

  const lines: string[] = []

  contextMessages.forEach((message) => {
    if (message.role === 'user') {
      lines.push(`Customer: ${compactText(message.text, 220)}`)
      return
    }

    lines.push(`Advisor: ${compactText(message.text, 260)}`)

    const recommendedIds = new Set(
      message.response?.recommendations?.map(
        (recommendation) => recommendation.public_id,
      ) || [],
    )
    const recommendedProducts =
      message.response?.products?.filter((product) =>
        recommendedIds.has(product.public_id),
      ) || []

    if (recommendedProducts.length > 0) {
      lines.push(
        `Recommended catalog items: ${recommendedProducts
          .slice(0, 5)
          .map((product) =>
            [
              product.name,
              product.type,
              product.category,
              product.roomType,
              product.material,
            ]
              .filter(Boolean)
              .join(' | '),
          )
          .join('; ')}`,
      )
    }
  })

  return lines.join('\n').slice(0, 2500)
}

export default function AiAdvisorChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([starterMessage])
  const [visibleMessageCount, setVisibleMessageCount] = useState(
    INITIAL_VISIBLE_MESSAGES,
  )
  const [isSending, setIsSending] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [selectedImagePreview, setSelectedImagePreview] = useState<
    string | null
  >(null)
  const [expandedReasons, setExpandedReasons] = useState<
    Record<string, boolean>
  >({})
  const [addingProductId, setAddingProductId] = useState<string | null>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const shouldStickToBottomRef = useRef(true)
  const { addToCart } = useCart()
  const { isLogin, user } = useAuthContext()

  const hiddenMessageCount = Math.max(0, messages.length - visibleMessageCount)
  const visibleMessages = useMemo(
    () => messages.slice(Math.max(0, messages.length - visibleMessageCount)),
    [messages, visibleMessageCount],
  )

  const productById = useMemo(() => {
    const products = new Map<string, AdvisorProduct>()

    messages.forEach((message) => {
      message.response?.products?.forEach((product) => {
        products.set(product.public_id, product)
      })
    })

    return products
  }, [messages])

  const setImageFile = (file: File | null) => {
    if (file && !file.type.startsWith('image/')) return
    if (file && file.size > 5 * 1024 * 1024) return

    if (selectedImagePreview) {
      URL.revokeObjectURL(selectedImagePreview)
    }

    setSelectedImage(file)
    setSelectedImagePreview(file ? URL.createObjectURL(file) : null)
  }

  const sendMessage = async (rawMessage: string) => {
    const message = rawMessage.trim()
    if ((!message && !selectedImage) || isSending) return
    const context = buildAdvisorContext(messages)

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      imageUrl: selectedImagePreview || undefined,
      text: message || 'Tư vấn bố trí nội thất cho phòng này',
    }

    const imageToSend = selectedImage
    shouldStickToBottomRef.current = true
    setMessages((currentMessages) => [...currentMessages, userMessage])
    setInput('')
    setSelectedImage(null)
    setSelectedImagePreview(null)
    setIsSending(true)

    const [data, error] = imageToSend
      ? await (() => {
          const formData = new FormData()
          formData.append('message', message)
          if (context) formData.append('context', context)
          formData.append('image', imageToSend)

          return client.post('/ai/room-advisor', formData)
        })()
      : await client.post('/ai/product-advisor', {
          context,
          message,
        })

    setIsSending(false)

    if (error || !data) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `assistant-error-${Date.now()}`,
          role: 'assistant',
          text: getAdvisorErrorMessage(error?.message),
        },
      ])
      return
    }

    const response = data as AdvisorResponse
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `assistant-${Date.now()}`,
        response,
        role: 'assistant',
        text: response.answer,
      },
    ])
  }

  const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault()

    await sendMessage(input)
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const imageItem = Array.from(event.clipboardData.items).find((item) =>
      item.type.startsWith('image/'),
    )
    const file = imageItem?.getAsFile()
    if (file) {
      setImageFile(file)
    }
  }

  const askFollowUp = (question: string) => {
    sendMessage(question)
  }

  const showOlderMessages = () => {
    shouldStickToBottomRef.current = false
    setVisibleMessageCount((currentValue) =>
      Math.min(messages.length, currentValue + HISTORY_PAGE_SIZE),
    )
  }

  useEffect(() => {
    if (!isOpen || !shouldStickToBottomRef.current) return

    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ block: 'end' })
    })
  }, [isOpen, isSending, messages.length, visibleMessages.length])

  useEffect(() => {
    if (!isOpen) return
    shouldStickToBottomRef.current = true
    setVisibleMessageCount((currentValue) =>
      Math.min(
        Math.max(currentValue, INITIAL_VISIBLE_MESSAGES),
        messages.length,
      ),
    )
  }, [isOpen, messages.length])

  const toggleReason = (publicId: string) => {
    setExpandedReasons((currentValue) => ({
      ...currentValue,
      [publicId]: !currentValue[publicId],
    }))
  }

  const handleAddToCart = async (product: AdvisorProduct) => {
    if (addingProductId) return

    setAddingProductId(product.public_id)

    try {
      if (product.type === 'roomset') {
        const [roomset, error] = await roomSetModel.getOne(product.public_id)
        if (error || !roomset) {
          await addToCart(
            {
              id: product.id,
              public_id: product.public_id,
              name: product.name,
              origin_price: product.price,
              currency: 'VND',
              room_discount: 0,
              rate: 4.5,
              store: 0,
              available: true,
              description: null,
              images: product.image_url
                ? [{ image_url: product.image_url } as any]
                : [],
            } as RoomSet,
            1,
            CartItemType.ROOMSET,
          )
          return
        }

        await addToCart(roomset, 1, CartItemType.ROOMSET)
        return
      }

      const [fullProduct, error] = await productModel.getOne(product.public_id)
      if (error || !fullProduct) {
        await addToCart(
          {
            id: product.id,
            public_id: product.public_id,
            name: product.name,
            origin_price: product.price,
            real_price: product.price,
            currency: 'VND',
            sales: 0,
            tax: 0,
            quantity: 0,
            rate: 4.5,
            description: null,
            warranty: null,
            size: product.size || null,
            store: null,
            material: product.material || null,
            category: null,
            images: product.image_url
              ? [{ image_url: product.image_url } as any]
              : [],
          } as Product,
          1,
          CartItemType.PRODUCT,
        )
        return
      }

      await addToCart(fullProduct, 1, CartItemType.PRODUCT)
    } finally {
      setAddingProductId(null)
    }
  }

  const getSafeAction = (action: AdvisorAction): AdvisorAction | null => {
    const allowedPaths = [
      '/',
      '/account',
      '/account/address',
      '/admin',
      '/cart',
      '/login',
      '/products',
      '/register',
      '/roomsets',
    ]
    const isAllowed = allowedPaths.some(
      (path) => action.href === path || action.href.startsWith(`${path}?`),
    )
    if (!isAllowed) return null

    if (
      action.roles?.length &&
      (!user?.role || !action.roles.includes(user.role))
    ) {
      return null
    }

    if (action.requiresAuth && !isLogin) {
      return {
        href: ROUTES.LOGIN,
        label: 'Đăng nhập để tiếp tục',
      }
    }

    return action
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90]">
      {isOpen && (
        <section className="mb-4 flex h-[min(620px,calc(100vh-120px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-md border border-[#E7D6C4] bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#E7D6C4] bg-[#704635] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <h2 className="text-sm font-bold">Anha AI advisor</h2>
                <p className="text-xs text-white/75">Tư vấn sản phẩm</p>
              </div>
            </div>
            <button
              aria-label="Close AI chat"
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              type="button"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#FCFAF6] p-4">
            {hiddenMessageCount > 0 && (
              <div className="sticky top-0 z-10 flex justify-center pb-1">
                <button
                  className="rounded-full border border-[#E7D6C4] bg-white px-4 py-2 text-xs font-bold text-[#704635] shadow-sm transition hover:border-brand-mint hover:text-brand-mint"
                  type="button"
                  onClick={showOlderMessages}
                >
                  Xem thêm lịch sử cũ hơn ({hiddenMessageCount})
                </button>
              </div>
            )}

            {visibleMessages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === 'user'
                    ? 'ml-auto max-w-[84%]'
                    : 'mr-auto max-w-[92%]'
                }
              >
                <div
                  className={
                    message.role === 'user'
                      ? 'rounded-md bg-brand-mint px-4 py-3 text-sm leading-6 text-white'
                      : 'rounded-md border border-[#E7D6C4] bg-white px-4 py-3 text-sm leading-6 text-[#704635]'
                  }
                >
                  {message.role === 'assistant'
                    ? renderAssistantText(message.text)
                    : message.text}
                  {message.imageUrl && (
                    <img
                      alt="Room preview"
                      className="mt-3 max-h-40 w-full rounded-md object-cover"
                      src={optimizeCloudinaryUrl(message.imageUrl)}
                    />
                  )}
                </div>

                {message.response?.recommendations?.length ? (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#8A6A58]">
                      {message.response.recommendations.length} gợi ý phù hợp
                    </p>
                    {message.response.recommendations.map((recommendation) => {
                      const product = productById.get(recommendation.public_id)

                      return (
                        <Link
                          key={recommendation.public_id}
                          className="block rounded-md border border-[#E7D6C4] bg-white p-3 transition hover:border-brand-mint"
                          href={
                            product?.type === 'roomset'
                              ? ROUTES.roomDetail(recommendation.public_id)
                              : ROUTES.productDetail(recommendation.public_id)
                          }
                        >
                          <div className="flex gap-3">
                            <div className="w-20 shrink-0">
                              <img
                                alt={product?.name || recommendation.public_id}
                                className="h-20 w-20 rounded-md object-cover"
                                src={optimizeCloudinaryUrl(
                                  product?.image_url || '/placeholder.webp',
                                )}
                              />
                              {product && (
                                <button
                                  className="mt-2 w-full rounded-md bg-brand-mint px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-70"
                                  disabled={
                                    addingProductId === product.public_id
                                  }
                                  type="button"
                                  onClick={(event) => {
                                    event.preventDefault()
                                    event.stopPropagation()
                                    handleAddToCart(product)
                                  }}
                                >
                                  {addingProductId === product.public_id
                                    ? 'Adding...'
                                    : 'Add to cart'}
                                </button>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-2 text-sm font-bold text-[#704635]">
                                {product?.name || recommendation.public_id}
                              </p>
                              <p
                                className={`mt-1 text-xs leading-5 text-brand-gray ${
                                  expandedReasons[recommendation.public_id]
                                    ? ''
                                    : 'line-clamp-2'
                                }`}
                              >
                                {recommendation.reason}
                              </p>
                              {recommendation.reason.length > 78 && (
                                <button
                                  className="mt-1 text-xs font-semibold text-brand-mint hover:underline"
                                  type="button"
                                  onClick={(event) => {
                                    event.preventDefault()
                                    event.stopPropagation()
                                    toggleReason(recommendation.public_id)
                                  }}
                                >
                                  {expandedReasons[recommendation.public_id]
                                    ? 'Thu gọn'
                                    : 'Xem thêm'}
                                </button>
                              )}
                              {product && (
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8A6A58]">
                                  <span>{formatPrice(product.price || 0)}</span>
                                  {product.material && (
                                    <span>{product.material}</span>
                                  )}
                                  {product.size && <span>{product.size}</span>}
                                </div>
                              )}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                ) : null}

                {message.response?.actions?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.response.actions
                      .map(getSafeAction)
                      .filter((action): action is AdvisorAction =>
                        Boolean(action),
                      )
                      .map((action) => (
                        <Link
                          key={`${action.label}-${action.href}`}
                          className="rounded-full bg-[#704635] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-mint"
                          href={action.href}
                        >
                          {action.label}
                        </Link>
                      ))}
                  </div>
                ) : null}

                {message.response?.followUpQuestions?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.response.followUpQuestions.map((question) => (
                      <button
                        key={question}
                        className="rounded-full border border-[#E7D6C4] bg-white px-3 py-1.5 text-left text-xs font-semibold text-[#704635] transition hover:border-brand-mint hover:text-brand-mint disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={isSending}
                        type="button"
                        onClick={() => askFollowUp(question)}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {isSending && (
              <div className="mr-auto flex max-w-[92%] items-center gap-2 rounded-md border border-[#E7D6C4] bg-white px-4 py-3 text-sm text-[#704635]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tư vấn...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="flex gap-2 border-t border-[#E7D6C4] bg-white p-3"
            onSubmit={handleSubmit}
          >
            <div className="min-w-0 flex-1">
              {selectedImagePreview && (
                <div className="mb-2 flex items-center gap-2 rounded-md border border-[#E7D6C4] bg-[#FFFCF8] p-2">
                  <img
                    alt="Selected room"
                    className="h-12 w-12 rounded-md object-cover"
                    src={selectedImagePreview}
                  />
                  <p className="min-w-0 flex-1 truncate text-xs font-semibold text-[#704635]">
                    Ảnh phòng đã chọn
                  </p>
                  <button
                    aria-label="Remove selected image"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#704635] hover:bg-brand-beige"
                    type="button"
                    onClick={() => setImageFile(null)}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              <input
                aria-label="Ask AI advisor"
                className="h-10 w-full rounded-md border border-[#E7D6C4] px-3 text-sm text-[#704635] outline-none transition focus:border-brand-mint"
                placeholder="VD: Nên đặt gì vào phòng này?"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onPaste={handlePaste}
              />
            </div>
            <button
              aria-label="Upload room image"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E7D6C4] bg-white text-[#704635] transition hover:border-brand-mint hover:text-brand-mint"
              type="button"
              onClick={() => imageInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
            </button>
            <button
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-mint text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSending || (!input.trim() && !selectedImage)}
              type="submit"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
            <input
              ref={imageInputRef}
              accept="image/*"
              capture="environment"
              className="hidden"
              type="file"
              onChange={(event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) setImageFile(file)
              }}
            />
          </form>
        </section>
      )}

      <button
        aria-label="Open AI advisor chat"
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#704635] text-white shadow-xl transition hover:bg-brand-mint"
        type="button"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <BotMessageSquare className="h-6 w-6" />
        )}
      </button>
    </div>
  )
}

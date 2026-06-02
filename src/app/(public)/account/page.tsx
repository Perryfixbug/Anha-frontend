'use client'

import { ChangeEvent, useEffect, useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import {
  Camera,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Home,
  Image as ImageIcon,
  Mail,
  Package,
  PenLine,
  Phone,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  KeyRound,
  Truck,
  X,
  UserRound,
} from 'lucide-react'
import { PageLoader, SectionLoader } from '@/components/Loader'
import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'
import { addressToString } from '@/utils/address-to-string'
import { getOrderItemImage, getOrderItemName } from '@/utils/order-item-display'
import { orderModel } from '@/services/models/orderModel'
import { paymentModel } from '@/services/models/paymentModel'
import { productModel } from '@/services/models/productModel'
import { resellRequestModel } from '@/services/models/resellRequestModel'
import { userModel } from '@/services/models/userModel'
import { formatPrice } from '@/utils/format-price'
import {
  Address,
  Comment,
  Order,
  OrderWebhook,
  Product,
  Rate,
  ResellRequest,
} from '@/types'
import client from '@/services/request/client'
import { getRecentlyViewedProducts } from '@/libs/helpers/recentlyViewedProductsStorage'
import StarRating from '@/components/StarRating/StarRating'
import { ProductListItem } from '@/components/ProductCard'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

type ProfileTab = 'overview' | 'orders' | 'resell' | 'reviews' | 'settings'
type ProfileImageType = 'avatar' | 'background'
type CropOffset = { x: number; y: number }
type ImageSize = { width: number; height: number }
type ProfileFormValues = {
  birth_date: string
  email: string
  name: string
  phone: string
}
type ProfileReview = Comment & {
  rate?: { value?: number }
}
const statCards = [
  {
    label: 'Total Orders',
    key: 'total',
    icon: ShoppingBag,
    iconClassName: 'bg-[#F4DFC6] text-[#7B4A36]',
  },
  {
    label: 'Delivering Orders',
    key: 'delivering',
    icon: Truck,
    iconClassName: 'bg-[#FFF0A8] text-[#D97706]',
  },
  {
    label: 'Pending Orders',
    key: 'pending',
    icon: Package,
    iconClassName: 'bg-[#FFD1D8] text-[#E11D48]',
  },
  {
    label: 'Completed Orders',
    key: 'completed',
    icon: CheckCircle2,
    iconClassName: 'bg-[#B8F3D1] text-[#059669]',
  },
] as const

const tabs: { key: ProfileTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'orders', label: 'Order history' },
  { key: 'resell', label: 'Resell requests' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'settings', label: 'Settings' },
]

function formatDate(date?: Date | string | null) {
  if (!date) return 'Not updated'

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return 'Not updated'

  return new Intl.DateTimeFormat('en-GB').format(parsedDate)
}

function formatDateInput(date?: Date | string | null) {
  if (!date) return ''

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return ''

  return parsedDate.toISOString().slice(0, 10)
}

function getTodayInputValue() {
  return new Date().toISOString().slice(0, 10)
}

function getInitial(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || 'A'
  return source.charAt(0).toUpperCase()
}

function getOrderStats(orders: Order[]) {
  return orders.reduce(
    (stats, order) => {
      const status = order.status?.toLowerCase()

      stats.total += 1

      if (status === 'pending') {
        stats.pending += 1
      }

      if (status === 'confirm' || status === 'shipping') {
        stats.delivering += 1
      }

      if (status === 'done') {
        stats.completed += 1
      }

      return stats
    },
    {
      completed: 0,
      delivering: 0,
      pending: 0,
      total: 0,
    },
  )
}

function getOrderShippingFee(order: Order) {
  return Number(order.shipping?.fee ?? order.deliveryFee ?? 0)
}

function getOrderItemsSubtotal(order: Order) {
  return (order.items || []).reduce(
    (total, item) => total + Number(item.origin_price || 0) * item.quantity,
    0,
  )
}

function getOrderStatusLabel(status?: string) {
  const normalizedStatus = status?.toLowerCase()

  if (normalizedStatus === 'pending') return 'Pending'
  if (normalizedStatus === 'confirm') return 'Confirmed'
  if (normalizedStatus === 'shipping') return 'Delivering'
  if (normalizedStatus === 'done') return 'Completed'
  if (normalizedStatus === 'failed') return 'Failed'

  return status || 'Unknown'
}

function getOrderStatusClassName(status?: string) {
  const normalizedStatus = status?.toLowerCase()

  if (normalizedStatus === 'done') {
    return 'bg-[#DDF8E9] text-[#047857]'
  }

  if (normalizedStatus === 'shipping' || normalizedStatus === 'confirm') {
    return 'bg-[#FFF0A8] text-[#B45309]'
  }

  if (normalizedStatus === 'failed') {
    return 'bg-[#FFE4E6] text-[#BE123C]'
  }

  return 'bg-[#F4DFC6] text-[#704635]'
}

function getResellStatusLabel(status?: string) {
  if (status === 'pending') return 'Waiting for admin'
  if (status === 'approved') return 'Waiting for your confirmation'
  if (status === 'rejected') return 'Declined by admin'
  if (status === 'customer_accepted') return 'Confirmed by you'
  if (status === 'customer_declined') return 'Declined by you'
  if (status === 'completed') return 'Completed'
  return status || 'Unknown'
}

function getResellStatusClassName(status?: string) {
  if (status === 'customer_accepted' || status === 'completed')
    return 'bg-[#DDF8E9] text-[#047857]'
  if (status === 'rejected' || status === 'customer_declined') {
    return 'bg-[#FFE4E6] text-[#BE123C]'
  }
  if (status === 'approved') return 'bg-[#FFF0A8] text-[#B45309]'
  return 'bg-[#F4DFC6] text-[#704635]'
}

function getResellTotalAmount(request: ResellRequest) {
  const price = Number(request.admin_price ?? 0)
  const pickupFee = getResellPickupFee(request)

  return price + pickupFee
}

function getResellPickupFee(request: ResellRequest) {
  return Number(request.pickup_shipping_fee ?? 0)
}

function getResellPickupEstimate(request: ResellRequest) {
  return request.estimate_pickup_at || null
}

function canContinuePayment(order: Order) {
  const status = order.status?.toLowerCase()
  const paymentStatus = order.payment_status?.toLowerCase()

  return (
    status === 'pending' &&
    paymentStatus !== 'paid' &&
    paymentStatus !== 'success' &&
    paymentStatus !== 'completed'
  )
}

function getOrderItemsText(order: Order) {
  const items = order.items || []

  if (!items.length) return 'No items'

  const firstItem = items[0]
  const firstName = getOrderItemName(firstItem)
  const remainingItems = items.length - 1

  if (remainingItems <= 0) {
    return `${firstName} x${firstItem.quantity}`
  }

  return `${firstName} x${firstItem.quantity} +${remainingItems} more`
}

function getDefaultAddress(addresses?: Address[]) {
  if (!addresses?.length) return undefined

  return addresses.find((address) => address.is_default) || addresses[0]
}

function attachRatesToReviews(comments: Comment[], rates: Rate[]) {
  return comments.map((comment) => {
    const rate = rates.find(
      (item) =>
        item.user?.id === comment.user?.id &&
        item.product?.id === comment.product?.id,
    )

    return {
      ...comment,
      rate: rate ? { value: rate.value } : undefined,
    }
  })
}

function constrainCropOffset(
  frameSize: ImageSize,
  imageSize: ImageSize,
  zoom: number,
  offset: CropOffset,
) {
  const coverScale = Math.max(
    frameSize.width / imageSize.width,
    frameSize.height / imageSize.height,
  )
  const displayWidth = imageSize.width * coverScale * zoom
  const displayHeight = imageSize.height * coverScale * zoom
  const maxX = Math.max(0, (displayWidth - frameSize.width) / 2)
  const maxY = Math.max(0, (displayHeight - frameSize.height) / 2)

  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  }
}

async function createCroppedImageFile({
  file,
  frameSize,
  imageSize,
  offset,
  previewUrl,
  type,
  zoom,
}: {
  file: File
  frameSize: ImageSize
  imageSize: ImageSize
  offset: CropOffset
  previewUrl: string
  type: ProfileImageType
  zoom: number
}) {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = previewUrl
  })

  const coverScale = Math.max(
    frameSize.width / imageSize.width,
    frameSize.height / imageSize.height,
  )
  const finalScale = coverScale * zoom
  const sourceX = Math.max(
    0,
    (imageSize.width * finalScale - frameSize.width) / 2 / finalScale -
      offset.x / finalScale,
  )
  const sourceY = Math.max(
    0,
    (imageSize.height * finalScale - frameSize.height) / 2 / finalScale -
      offset.y / finalScale,
  )
  const sourceWidth = Math.min(
    imageSize.width - sourceX,
    frameSize.width / finalScale,
  )
  const sourceHeight = Math.min(
    imageSize.height - sourceY,
    frameSize.height / finalScale,
  )
  const outputWidth = type === 'avatar' ? 512 : 1600
  const outputHeight = Math.round(
    outputWidth * (frameSize.height / frameSize.width),
  )
  const canvas = document.createElement('canvas')
  canvas.width = outputWidth
  canvas.height = outputHeight

  const context = canvas.getContext('2d')
  if (!context) return file

  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    outputWidth,
    outputHeight,
  )

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, file.type || 'image/jpeg', 0.9)
  })

  if (!blob) {
    throw new Error('Could not crop image')
  }

  return new File([blob], file.name, {
    lastModified: Date.now(),
    type: blob.type || file.type,
  })
}

export default function AccountPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLogin, loading, fetchProfile } = useAuthContext()
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview')
  const [uploadingImageType, setUploadingImageType] =
    useState<ProfileImageType | null>(null)
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState<ProfileFormValues>({
    birth_date: '',
    email: '',
    name: '',
    phone: '',
  })
  const [passwordForm, setPasswordForm] = useState({
    confirm_password: '',
    current_password: '',
    new_password: '',
  })
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isSavingNotifications, setIsSavingNotifications] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoadingOrders, setIsLoadingOrders] = useState(false)
  const [resellRequests, setResellRequests] = useState<ResellRequest[]>([])
  const [isLoadingResellRequests, setIsLoadingResellRequests] = useState(false)
  const [selectedResellRequest, setSelectedResellRequest] =
    useState<ResellRequest | null>(null)
  const [respondingResellRequestId, setRespondingResellRequestId] = useState<
    string | null
  >(null)
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [selectedOrderWebhook, setSelectedOrderWebhook] =
    useState<OrderWebhook | null>(null)
  const [isLoadingOrderWebhook, setIsLoadingOrderWebhook] = useState(false)
  const [reviews, setReviews] = useState<ProfileReview[]>([])
  const [isLoadingReviews, setIsLoadingReviews] = useState(false)
  const [recentProducts, setRecentProducts] = useState<Product[]>([])
  const [isLoadingRecentProducts, setIsLoadingRecentProducts] = useState(false)
  const [photoType, setPhotoType] = useState<ProfileImageType>('avatar')
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [selectedImagePreview, setSelectedImagePreview] = useState<
    string | null
  >(null)
  const [cropFrameSize, setCropFrameSize] = useState<ImageSize | null>(null)
  const [cropImageSize, setCropImageSize] = useState<ImageSize | null>(null)
  const [cropOffset, setCropOffset] = useState<CropOffset>({ x: 0, y: 0 })
  const [cropZoom, setCropZoom] = useState(1)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const cropFrameRef = useRef<HTMLDivElement>(null)
  const cropDragRef = useRef<{
    origin: CropOffset
    startX: number
    startY: number
  } | null>(null)

  useEffect(() => {
    if (!loading && !isLogin) {
      router.replace(ROUTES.LOGIN)
    }
  }, [isLogin, loading, router])

  useEffect(() => {
    const tab = searchParams.get('tab')

    if (
      tab === 'overview' ||
      tab === 'orders' ||
      tab === 'resell' ||
      tab === 'reviews' ||
      tab === 'settings'
    ) {
      setActiveTab(tab)
    }
  }, [searchParams])

  useEffect(() => {
    if (!isLogin) {
      setRecentProducts([])
      return undefined
    }

    let mounted = true

    const loadRecentProducts = async () => {
      const productIds = getRecentlyViewedProducts().slice(0, 4)

      if (!productIds.length) {
        setRecentProducts([])
        return
      }

      setIsLoadingRecentProducts(true)

      const products = await Promise.all(
        productIds.map(async (productId) => {
          const [product] = await productModel.getOne(productId)
          return product
        }),
      )

      if (!mounted) return

      setRecentProducts(
        products.filter((product): product is Product => Boolean(product)),
      )
      setIsLoadingRecentProducts(false)
    }

    loadRecentProducts()

    return () => {
      mounted = false
    }
  }, [isLogin])

  useEffect(() => {
    if (!isLogin) {
      setOrders([])
      return undefined
    }

    let mounted = true

    const loadOrders = async () => {
      setIsLoadingOrders(true)

      const [data, error] = await orderModel.getMyOrders()

      if (!mounted) return

      if (error) {
        console.error('Failed to load account orders', error)
        setOrders([])
        setIsLoadingOrders(false)
        return
      }

      setOrders(data || [])
      setIsLoadingOrders(false)
    }

    loadOrders()

    return () => {
      mounted = false
    }
  }, [isLogin])

  useEffect(() => {
    if (!isLogin) {
      setResellRequests([])
      return undefined
    }

    let mounted = true

    const loadResellRequests = async () => {
      setIsLoadingResellRequests(true)
      const [data, error] = await resellRequestModel.getMine()

      if (!mounted) return

      setResellRequests(error ? [] : data || [])
      setIsLoadingResellRequests(false)
    }

    loadResellRequests()

    return () => {
      mounted = false
    }
  }, [isLogin])

  useEffect(() => {
    if (!isLogin || !user?.id) {
      setReviews([])
      return undefined
    }

    let mounted = true

    const loadReviews = async () => {
      setIsLoadingReviews(true)

      const [[commentData], [rateData]] = await Promise.all([
        client.get('/comments', {
          type: 'product',
          userId: user.id,
        }),
        client.get('/rates', {
          userId: user.id,
        }),
      ])

      if (!mounted) return

      const nextComments = Array.isArray(commentData)
        ? (commentData as Comment[])
        : []
      const nextRates = Array.isArray(rateData) ? (rateData as Rate[]) : []

      setReviews(attachRatesToReviews(nextComments, nextRates))
      setIsLoadingReviews(false)
    }

    loadReviews()

    return () => {
      mounted = false
    }
  }, [isLogin, user?.id])

  useEffect(() => {
    if (!selectedOrder) {
      setSelectedOrderWebhook(null)
      setIsLoadingOrderWebhook(false)
      return undefined
    }

    let mounted = true
    const orderId = selectedOrder.public_id || selectedOrder.id

    const loadOrderWebhook = async () => {
      setIsLoadingOrderWebhook(true)
      const [data] = await orderModel.getWebhook(orderId)

      if (!mounted) return

      setSelectedOrderWebhook(data || null)
      setIsLoadingOrderWebhook(false)
    }

    loadOrderWebhook()

    return () => {
      mounted = false
    }
  }, [selectedOrder])

  const defaultAddress = useMemo(
    () => getDefaultAddress(user?.addresses),
    [user?.addresses],
  )
  const orderStats = useMemo(() => getOrderStats(orders), [orders])

  const displayName =
    user?.name?.trim() || user?.email?.split('@')[0] || 'Anha customer'
  const displayEmail = user?.email || 'No email'
  const phone = user?.phone || 'Not updated'
  const joinedDate = formatDate(user?.createdAt)
  const birthday = formatDate(user?.birth_date)
  const todayInputValue = getTodayInputValue()
  const avatarUrl = user?.avatar_url || user?.avatar
  const backgroundUrl = user?.background_url
  const currentProfileImage = photoType === 'avatar' ? avatarUrl : backgroundUrl
  const currentPreviewImage = selectedImagePreview || currentProfileImage
  let previewContainerClass =
    'flex h-36 w-full max-w-[420px] items-center justify-center overflow-hidden rounded-md border border-[#E7D6C4] bg-white'
  if (selectedImageFile) {
    previewContainerClass =
      'relative flex h-72 w-full cursor-grab touch-none items-center justify-center overflow-hidden rounded-md bg-[#1F1F1F] active:cursor-grabbing'
  } else if (photoType === 'avatar') {
    previewContainerClass =
      'flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-8 border-[#F6E6D1] bg-white'
  }
  const cropDisplaySize =
    cropFrameSize && cropImageSize
      ? (() => {
          const coverScale = Math.max(
            cropFrameSize.width / cropImageSize.width,
            cropFrameSize.height / cropImageSize.height,
          )

          return {
            height: cropImageSize.height * coverScale * cropZoom,
            width: cropImageSize.width * coverScale * cropZoom,
          }
        })()
      : null

  const resetCrop = () => {
    setCropImageSize(null)
    setCropOffset({ x: 0, y: 0 })
    setCropZoom(1)
  }

  const measureCropFrame = () => {
    const frame = cropFrameRef.current
    if (!frame) return

    setCropFrameSize({
      height: frame.clientHeight,
      width: frame.clientWidth,
    })
  }

  const openPhotoModal = (type: ProfileImageType) => {
    setPhotoType(type)
    setSelectedImageFile(null)
    setSelectedImagePreview(null)
    resetCrop()
    setIsPhotoModalOpen(true)
  }

  const closePhotoModal = () => {
    setIsPhotoModalOpen(false)
    setSelectedImageFile(null)
    setSelectedImagePreview(null)
    resetCrop()
  }

  const openProfileModal = () => {
    if (!user) return

    setProfileForm({
      birth_date: formatDateInput(user.birth_date),
      email: user.email || '',
      name: user.name || '',
      phone: user.phone || '',
    })
    setIsProfileModalOpen(true)
  }

  const handleProfileFormChange = (
    field: keyof ProfileFormValues,
    value: string,
  ) => {
    setProfileForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
  }

  const handleSaveProfile = async () => {
    if (!user?.public_id) return

    const name = profileForm.name.trim()
    const email = profileForm.email.trim()
    const phone = profileForm.phone.trim()

    if (!name) {
      toast.error('Please enter your name')
      return
    }

    if (!email) {
      toast.error('Please enter your email')
      return
    }

    setIsSavingProfile(true)

    const [, error] = await userModel.update(
      {
        birth_date: profileForm.birth_date || null,
        email,
        name,
        phone: phone || null,
      },
      user.public_id,
    )

    setIsSavingProfile(false)

    if (error) {
      toast.error(error.message || 'Could not update profile')
      return
    }

    await fetchProfile()
    setIsProfileModalOpen(false)
    toast.success('Profile updated')
  }

  const handlePasswordFormChange = (
    field: keyof typeof passwordForm,
    value: string,
  ) => {
    setPasswordForm((current) => ({ ...current, [field]: value }))
  }

  const handleChangePassword = async () => {
    if (!user || user.auth_provider === 'google') return

    if (!passwordForm.current_password || !passwordForm.new_password) {
      toast.error('Please fill in your current and new password')
      return
    }

    if (passwordForm.new_password.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('Password confirmation does not match')
      return
    }

    setIsChangingPassword(true)
    const [, error] = await userModel.changeMyPassword({
      current_password: passwordForm.current_password,
      new_password: passwordForm.new_password,
    })
    setIsChangingPassword(false)

    if (error) {
      toast.error(error.message || 'Could not change password')
      return
    }

    setPasswordForm({
      confirm_password: '',
      current_password: '',
      new_password: '',
    })
    toast.success('Password changed')
  }

  const handleNotificationChange = async (
    field:
      | 'receive_broadcast'
      | 'receive_order_status_email'
      | 'receive_voucher_news',
    value: boolean,
  ) => {
    setIsSavingNotifications(true)
    const [, error] = await userModel.updateNotificationPreferences({
      [field]: value,
    })
    setIsSavingNotifications(false)

    if (error) {
      toast.error(error.message || 'Could not update notifications')
      return
    }

    await fetchProfile()
    toast.success('Notification settings updated')
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Delete your account permanently? This action cannot be undone.',
    )
    if (!confirmed) return

    setIsDeletingAccount(true)
    const [, error] = await userModel.deleteMyAccount()
    setIsDeletingAccount(false)

    if (error) {
      toast.error(error.message || 'Could not delete account')
      return
    }

    toast.success('Account deleted')
    router.replace(ROUTES.HOME)
    window.location.reload()
  }

  const openOrderDetail = (order: Order) => {
    setSelectedOrder(order)
  }

  const closeOrderDetail = () => {
    setSelectedOrder(null)
  }

  const handleContinuePayment = async (order: Order) => {
    if (!canContinuePayment(order)) return

    const orderId = order.public_id || order.id
    setPayingOrderId(orderId)

    const [paymentUrl, paymentErr] = await paymentModel.create(order.public_id)

    if (paymentErr || !paymentUrl) {
      toast.error(paymentErr?.message || 'Could not open payment')
      setPayingOrderId(null)
      return
    }

    router.push(paymentUrl)
  }

  const reloadResellRequests = async () => {
    const [data, error] = await resellRequestModel.getMine()
    setResellRequests(error ? [] : data || [])
    return error
  }

  const handleResellDecision = async (
    request: ResellRequest,
    decision: 'accept' | 'decline',
  ) => {
    setRespondingResellRequestId(request.id)
    const [updated, error] = await resellRequestModel.decide(request.id, {
      decision,
    })
    setRespondingResellRequestId(null)

    if (error) {
      toast.error(error.message || 'Could not update request')
      return
    }

    toast.success(
      decision === 'accept' ? 'Request accepted' : 'Request declined',
    )
    await reloadResellRequests()
    setSelectedResellRequest(updated || { ...request })
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }

    if (selectedImagePreview) {
      URL.revokeObjectURL(selectedImagePreview)
    }

    setSelectedImageFile(file)
    setSelectedImagePreview(URL.createObjectURL(file))
    resetCrop()
  }

  const handleSaveImage = async () => {
    if (!selectedImageFile) {
      toast.error('Please choose an image first')
      return
    }

    if (!selectedImagePreview || !cropFrameSize || !cropImageSize) {
      toast.error('Image is still loading')
      return
    }

    setUploadingImageType(photoType)
    let croppedFile: File

    try {
      croppedFile = await createCroppedImageFile({
        file: selectedImageFile,
        frameSize: cropFrameSize,
        imageSize: cropImageSize,
        offset: cropOffset,
        previewUrl: selectedImagePreview,
        type: photoType,
        zoom: cropZoom,
      })
    } catch {
      setUploadingImageType(null)
      toast.error('Could not crop this image. Please choose a new image.')
      return
    }

    const [, error] =
      photoType === 'avatar'
        ? await userModel.updateMyAvatar(croppedFile)
        : await userModel.updateMyBackground(croppedFile)

    setUploadingImageType(null)

    if (error) {
      toast.error(error.message || 'Could not upload image')
      return
    }

    await fetchProfile()
    closePhotoModal()
    toast.success(
      photoType === 'avatar' ? 'Avatar updated' : 'Background updated',
    )
  }

  useEffect(() => {
    return () => {
      if (selectedImagePreview) {
        URL.revokeObjectURL(selectedImagePreview)
      }
    }
  }, [selectedImagePreview])

  useEffect(() => {
    if (!isPhotoModalOpen) return undefined

    measureCropFrame()
    window.addEventListener('resize', measureCropFrame)

    return () => {
      window.removeEventListener('resize', measureCropFrame)
    }
  }, [isPhotoModalOpen, photoType])

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const dragState = cropDragRef.current
      if (!dragState || !cropFrameSize || !cropImageSize) return

      const nextOffset = {
        x: dragState.origin.x + event.clientX - dragState.startX,
        y: dragState.origin.y + event.clientY - dragState.startY,
      }

      setCropOffset(
        constrainCropOffset(cropFrameSize, cropImageSize, cropZoom, nextOffset),
      )
    }

    const handlePointerUp = () => {
      cropDragRef.current = null
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [cropFrameSize, cropImageSize, cropZoom])

  if (loading || !user) {
    return <PageLoader />
  }

  return (
    <main className="min-h-screen bg-[#FCFAF6] pb-16">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div>
          <div className="h-52 md:h-64 bg-[#D7C3AA] relative overflow-hidden border-x border-[#E7D6C4]">
            {backgroundUrl ? (
              <img
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                src={backgroundUrl}
              />
            ) : (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#E8D5BD_0%,#F8EFE3_52%,#C7D8CD_100%)]" />
            )}
          </div>

          <div className="relative w-full rounded-b-md border-x border-b border-[#E7D6C4] bg-[#F6E6D1] px-5 pb-5 pt-20 sm:px-8 sm:pt-5">
            <div className="absolute left-5 sm:left-8 -top-[72px] z-10 h-36 w-36 rounded-full border-8 border-[#FCFAF6] bg-brand-mint overflow-hidden flex items-center justify-center text-5xl font-bold text-white shadow-sm">
              {avatarUrl ? (
                <img
                  alt={displayName}
                  className="h-full w-full object-cover"
                  src={optimizeCloudinaryUrl(avatarUrl)}
                />
              ) : (
                getInitial(user.name, user.email)
              )}
            </div>

            <div className="flex flex-col gap-5 sm:pl-44 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-[#704635]">
                  {displayName}
                </h1>
                <p className="mt-1 text-sm text-[#7B5C4A]">{displayEmail}</p>
                <p className="mt-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-mint">
                  <ShieldCheck className="h-4 w-4" />
                  {user.role}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-brand-mint bg-white px-5 text-sm font-semibold text-brand-mint transition hover:bg-brand-mint hover:text-white"
                  disabled={Boolean(uploadingImageType)}
                  type="button"
                  onClick={() => openPhotoModal('avatar')}
                >
                  <UserRound className="h-4 w-4" />
                  {uploadingImageType ? 'Uploading...' : 'Edit photo'}
                </button>
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-mint px-5 text-sm font-semibold text-white transition hover:bg-brand-mintHover"
                  type="button"
                  onClick={openProfileModal}
                >
                  <PenLine className="h-4 w-4" />
                  Edit profile
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5">
          <aside className="space-y-5">
            <section className="rounded-md bg-[#F5E6D2] border border-[#E7D6C4] p-5">
              <h2 className="text-lg font-bold text-[#704635]">About</h2>

              <div className="mt-5 space-y-4 text-sm text-[#704635]">
                <div className="flex gap-3 border-b border-[#D7BFA6] pb-4">
                  <CalendarDays className="h-5 w-5 shrink-0" />
                  <span>{birthday}</span>
                </div>
                <div className="flex gap-3 border-b border-[#D7BFA6] pb-4">
                  <Phone className="h-5 w-5 shrink-0" />
                  <span>{phone}</span>
                </div>
                <div className="flex gap-3 border-b border-[#D7BFA6] pb-4">
                  <Mail className="h-5 w-5 shrink-0" />
                  <span className="break-all">{displayEmail}</span>
                </div>
                <div className="flex gap-3">
                  <Clock3 className="h-5 w-5 shrink-0" />
                  <span>Joined {joinedDate}</span>
                </div>
              </div>
            </section>

            <section className="rounded-md bg-white border border-[#E7D6C4] p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#704635]">
                  Shipping address
                </h2>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-beige px-3 py-1 text-xs font-semibold text-[#704635]">
                    {user.addresses?.length || 0}
                  </span>
                  <Link
                    aria-label="Manage shipping addresses"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-brand-mint transition hover:bg-brand-beige hover:text-brand-mintHover"
                    href={ROUTES.ACCOUNT_ADDRESS}
                  >
                    <PenLine className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {defaultAddress ? (
                <div className="mt-5 rounded-md border border-[#E7D6C4] bg-[#FFF8ED] p-4 text-sm text-[#704635]">
                  <div className="flex items-center gap-2 font-semibold">
                    <Home className="h-4 w-4" />
                    {defaultAddress.name || displayName}
                  </div>
                  <p className="mt-2">{defaultAddress.phone}</p>
                  <p className="mt-2 leading-6">
                    {addressToString(defaultAddress)}
                  </p>
                </div>
              ) : (
                <div className="mt-5 rounded-md border border-dashed border-[#D7BFA6] p-4 text-sm text-brand-gray">
                  No shipping address yet.
                </div>
              )}
            </section>
          </aside>

          <section className="rounded-md border border-[#B88F78] bg-[#FFFCF8] p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#D7BFA6]">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key

                return (
                  <button
                    key={tab.key}
                    className={`pb-3 text-sm font-semibold transition ${
                      isActive
                        ? 'border-b-2 border-[#704635] text-[#704635]'
                        : 'text-[#8A6A58] hover:text-[#704635]'
                    }`}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.key)
                      router.replace(
                        tab.key === 'overview'
                          ? ROUTES.ACCOUNT
                          : `${ROUTES.ACCOUNT}?tab=${tab.key}`,
                        { scroll: false },
                      )
                    }}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {activeTab === 'overview' && (
              <div className="pt-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {statCards.map((card) => {
                    const Icon = card.icon

                    return (
                      <article
                        key={card.label}
                        className="rounded-md border border-[#B88F78] bg-[#FFFCF8] p-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm text-[#704635]">
                              {card.label}
                            </p>
                            <p className="mt-3 text-4xl font-medium text-[#704635]">
                              {isLoadingOrders ? '-' : orderStats[card.key]}
                            </p>
                          </div>
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-md ${card.iconClassName}`}
                          >
                            <Icon className="h-8 w-8" />
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>

                <div className="mt-7">
                  <div className="flex items-center justify-between border-b border-[#D7BFA6] pb-3">
                    <h3 className="text-base font-bold text-[#704635]">
                      Recent viewed
                    </h3>
                    <Link
                      className="text-sm font-semibold text-brand-mint hover:text-brand-mintHover"
                      href={ROUTES.PRODUCTS}
                    >
                      Browse products
                    </Link>
                  </div>
                  <div className="mt-4">
                    {isLoadingRecentProducts && (
                      <SectionLoader className="rounded-md border border-dashed border-[#D7BFA6] py-6" />
                    )}
                    {!isLoadingRecentProducts && recentProducts.length > 0 && (
                      <RecentProductsList products={recentProducts} />
                    )}
                    {!isLoadingRecentProducts &&
                      recentProducts.length === 0 && (
                        <div className="rounded-md border border-dashed border-[#D7BFA6] p-6 text-sm text-brand-gray">
                          No recently viewed products yet.
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="pt-5">
                {isLoadingOrders && (
                  <SectionLoader className="rounded-md border border-dashed border-[#D7BFA6] py-6" />
                )}

                {!isLoadingOrders && orders.length > 0 && (
                  <OrderHistoryList
                    orders={orders}
                    payingOrderId={payingOrderId}
                    onContinuePayment={handleContinuePayment}
                    onViewDetails={openOrderDetail}
                  />
                )}

                {!isLoadingOrders && orders.length === 0 && (
                  <EmptyPanel
                    description="Orders placed by this account will be shown here."
                    icon={ShoppingBag}
                    title="No orders yet"
                  />
                )}
              </div>
            )}

            {activeTab === 'resell' && (
              <div className="pt-5">
                {isLoadingResellRequests && (
                  <SectionLoader className="rounded-md border border-dashed border-[#D7BFA6] py-6" />
                )}

                {!isLoadingResellRequests && resellRequests.length > 0 && (
                  <ResellRequestList
                    requests={resellRequests}
                    onViewDetails={setSelectedResellRequest}
                  />
                )}

                {!isLoadingResellRequests && resellRequests.length === 0 && (
                  <EmptyPanel
                    description="Resell and trade-in requests submitted by this account will be shown here."
                    icon={RefreshCcw}
                    title="No resell requests yet"
                  />
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="pt-5">
                {isLoadingReviews && (
                  <SectionLoader className="rounded-md border border-dashed border-[#D7BFA6] py-6" />
                )}

                {!isLoadingReviews && reviews.length > 0 && (
                  <ProfileReviewsList reviews={reviews} />
                )}

                {!isLoadingReviews && reviews.length === 0 && (
                  <EmptyPanel
                    description="Product reviews written by this account will be listed here."
                    icon={PenLine}
                    title="No reviews yet"
                  />
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-5 pt-5">
                <section className="rounded-md border border-[#E7D6C4] bg-white p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-beige text-brand-mint">
                      <KeyRound className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#704635]">
                        Security
                      </h3>
                      <p className="mt-1 text-sm text-brand-gray">
                        Manage how you sign in to this account.
                      </p>
                    </div>
                  </div>

                  {user.auth_provider === 'google' ? (
                    <div className="mt-5 rounded-md border border-brand-mint/30 bg-brand-mint/10 p-4 text-sm font-semibold text-brand-mint">
                      Signed in with Google
                    </div>
                  ) : (
                    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                      <label
                        className="block space-y-2"
                        htmlFor="account-current-password"
                      >
                        <span className="text-xs font-bold uppercase tracking-wide text-[#704635]">
                          Current password
                        </span>
                        <input
                          className="input-address-style bg-white"
                          id="account-current-password"
                          placeholder="Enter current password"
                          type="password"
                          value={passwordForm.current_password}
                          onChange={(event) =>
                            handlePasswordFormChange(
                              'current_password',
                              event.target.value,
                            )
                          }
                        />
                      </label>
                      <label
                        className="block space-y-2"
                        htmlFor="account-new-password"
                      >
                        <span className="text-xs font-bold uppercase tracking-wide text-[#704635]">
                          New password
                        </span>
                        <input
                          className="input-address-style bg-white"
                          id="account-new-password"
                          placeholder="Enter new password"
                          type="password"
                          value={passwordForm.new_password}
                          onChange={(event) =>
                            handlePasswordFormChange(
                              'new_password',
                              event.target.value,
                            )
                          }
                        />
                      </label>
                      <label
                        className="block space-y-2"
                        htmlFor="account-confirm-password"
                      >
                        <span className="text-xs font-bold uppercase tracking-wide text-[#704635]">
                          Confirm password
                        </span>
                        <input
                          className="input-address-style bg-white"
                          id="account-confirm-password"
                          placeholder="Confirm new password"
                          type="password"
                          value={passwordForm.confirm_password}
                          onChange={(event) =>
                            handlePasswordFormChange(
                              'confirm_password',
                              event.target.value,
                            )
                          }
                        />
                      </label>
                      <button
                        className="h-11 rounded-md bg-brand-mint px-5 text-sm font-semibold text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-60 md:col-span-3 md:w-fit"
                        disabled={isChangingPassword}
                        type="button"
                        onClick={handleChangePassword}
                      >
                        {isChangingPassword ? 'Saving...' : 'Change password'}
                      </button>
                    </div>
                  )}
                </section>

                <section className="rounded-md border border-[#E7D6C4] bg-white p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-beige text-brand-mint">
                      <Bell className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#704635]">
                        Notifications
                      </h3>
                      <p className="mt-1 text-sm text-brand-gray">
                        Choose which emails you want to receive.
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 divide-y divide-[#E7D6C4] rounded-md border border-[#E7D6C4]">
                    <SettingToggle
                      checked={Boolean(user.receive_broadcast)}
                      disabled={isSavingNotifications}
                      label="Receive updates / broadcast email"
                      onChange={(value) =>
                        handleNotificationChange('receive_broadcast', value)
                      }
                    />
                    <SettingToggle
                      checked={user.receive_order_status_email !== false}
                      disabled={isSavingNotifications}
                      label="Order status email"
                      onChange={(value) =>
                        handleNotificationChange(
                          'receive_order_status_email',
                          value,
                        )
                      }
                    />
                    <SettingToggle
                      checked={user.receive_voucher_news !== false}
                      disabled={isSavingNotifications}
                      label="Voucher/product news"
                      onChange={(value) =>
                        handleNotificationChange('receive_voucher_news', value)
                      }
                    />
                  </div>
                </section>

                <section className="rounded-md border border-rose-200 bg-white p-5">
                  <h3 className="text-base font-bold text-rose-700">Privacy</h3>
                  <p className="mt-1 text-sm text-brand-gray">
                    Permanently delete your account and personal profile data.
                    This action cannot be undone.
                  </p>
                  <button
                    className="mt-4 rounded-md border border-rose-300 px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={isDeletingAccount}
                    type="button"
                    onClick={handleDeleteAccount}
                  >
                    {isDeletingAccount
                      ? 'Deleting account...'
                      : 'Delete account'}
                  </button>
                </section>
              </div>
            )}
          </section>
        </div>
      </section>

      {isProfileModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 px-4">
          <div className="w-full max-w-lg rounded-md bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-base font-bold text-[#704635]">
                Edit profile
              </h2>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div>
                <p className="text-sm font-semibold text-[#704635]">
                  Full name
                </p>
                <input
                  aria-label="Full name"
                  className="mt-2 h-11 w-full rounded-md border border-[#E7D6C4] bg-white px-4 text-sm text-[#704635] outline-none transition focus:border-brand-mint"
                  type="text"
                  value={profileForm.name}
                  onChange={(event) =>
                    handleProfileFormChange('name', event.target.value)
                  }
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#704635]">Email</p>
                <input
                  aria-label="Email"
                  className="mt-2 h-11 w-full rounded-md border border-[#E7D6C4] bg-white px-4 text-sm text-[#704635] outline-none transition focus:border-brand-mint"
                  type="email"
                  value={profileForm.email}
                  onChange={(event) =>
                    handleProfileFormChange('email', event.target.value)
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-[#704635]">Phone</p>
                  <input
                    aria-label="Phone"
                    className="mt-2 h-11 w-full rounded-md border border-[#E7D6C4] bg-white px-4 text-sm text-[#704635] outline-none transition focus:border-brand-mint"
                    placeholder="+84912345678"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(event) =>
                      handleProfileFormChange('phone', event.target.value)
                    }
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#704635]">
                    Birth date
                  </p>
                  <input
                    aria-label="Birth date"
                    className="mt-2 h-11 w-full rounded-md border border-[#E7D6C4] bg-white px-4 text-sm text-[#704635] outline-none transition focus:border-brand-mint"
                    max={todayInputValue}
                    type="date"
                    value={profileForm.birth_date}
                    onChange={(event) =>
                      handleProfileFormChange('birth_date', event.target.value)
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  className="h-10 rounded-md border border-gray-200 bg-white px-4 text-sm font-semibold text-[#704635] transition hover:bg-gray-50"
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="h-10 rounded-md bg-brand-mint px-5 text-sm font-semibold text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSavingProfile}
                  type="button"
                  onClick={handleSaveProfile}
                >
                  {isSavingProfile ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal
          isLoadingWebhook={isLoadingOrderWebhook}
          order={selectedOrder}
          payingOrderId={payingOrderId}
          webhook={selectedOrderWebhook}
          onClose={closeOrderDetail}
          onContinuePayment={handleContinuePayment}
        />
      )}

      {selectedResellRequest && (
        <ResellRequestDetailModal
          request={selectedResellRequest}
          respondingId={respondingResellRequestId}
          onClose={() => setSelectedResellRequest(null)}
          onDecision={handleResellDecision}
        />
      )}

      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 px-4">
          <div className="w-full max-w-lg rounded-md bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-base font-bold text-[#704635]">
                Change photo
              </h2>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                type="button"
                onClick={closePhotoModal}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-5 py-5">
              <div className="grid grid-cols-2 gap-3">
                <button
                  className={`flex h-11 items-center justify-center gap-2 rounded-md border text-sm font-semibold transition ${
                    photoType === 'avatar'
                      ? 'border-brand-mint bg-brand-mint text-white'
                      : 'border-gray-200 bg-white text-[#704635] hover:border-brand-mint'
                  }`}
                  type="button"
                  onClick={() => {
                    setPhotoType('avatar')
                    setSelectedImageFile(null)
                    setSelectedImagePreview(null)
                    resetCrop()
                  }}
                >
                  <UserRound className="h-4 w-4" />
                  Avatar
                </button>
                <button
                  className={`flex h-11 items-center justify-center gap-2 rounded-md border text-sm font-semibold transition ${
                    photoType === 'background'
                      ? 'border-brand-mint bg-brand-mint text-white'
                      : 'border-gray-200 bg-white text-[#704635] hover:border-brand-mint'
                  }`}
                  type="button"
                  onClick={() => {
                    setPhotoType('background')
                    setSelectedImageFile(null)
                    setSelectedImagePreview(null)
                    resetCrop()
                  }}
                >
                  <ImageIcon className="h-4 w-4" />
                  Background
                </button>
              </div>

              <div
                className={
                  selectedImageFile
                    ? 'mt-5'
                    : 'mt-5 flex min-h-56 items-center justify-center p-6'
                }
              >
                <div
                  className={previewContainerClass}
                  onPointerDown={(event) => {
                    if (!selectedImagePreview) return

                    cropDragRef.current = {
                      origin: cropOffset,
                      startX: event.clientX,
                      startY: event.clientY,
                    }
                  }}
                >
                  {currentPreviewImage &&
                    (selectedImageFile ? (
                      <>
                        <img
                          alt=""
                          className={
                            cropDisplaySize
                              ? 'pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none'
                              : 'pointer-events-none h-full w-full select-none object-contain'
                          }
                          src={currentPreviewImage}
                          style={
                            cropDisplaySize
                              ? {
                                  height: cropDisplaySize.height,
                                  transform: `translate(calc(-50% + ${cropOffset.x}px), calc(-50% + ${cropOffset.y}px))`,
                                  width: cropDisplaySize.width,
                                }
                              : undefined
                          }
                          onLoad={(event) => {
                            const image = event.currentTarget
                            setCropImageSize({
                              height: image.naturalHeight,
                              width: image.naturalWidth,
                            })
                            measureCropFrame()
                          }}
                        />
                        <div
                          ref={cropFrameRef}
                          className={
                            photoType === 'avatar'
                              ? 'pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white'
                              : 'pointer-events-none absolute left-1/2 top-1/2 h-36 w-[88%] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-white'
                          }
                          style={{
                            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.56)',
                          }}
                        />
                      </>
                    ) : (
                      <img
                        alt=""
                        className="h-full w-full object-cover"
                        src={currentPreviewImage}
                      />
                    ))}
                  {!currentPreviewImage && (
                    <div className="flex flex-col items-center gap-2 text-brand-gray">
                      {photoType === 'avatar' ? (
                        <Camera className="h-8 w-8" />
                      ) : (
                        <ImagePlus className="h-8 w-8" />
                      )}
                      <span className="text-sm">No image selected</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedImageFile && (
                <div className="mt-5">
                  <p className="text-sm font-semibold text-[#704635]">Zoom</p>
                  <input
                    aria-label="Zoom profile image"
                    className="mt-2 w-full accent-brand-mint"
                    max="3"
                    min="1"
                    step="0.05"
                    type="range"
                    value={cropZoom}
                    onChange={(event) => {
                      const nextZoom = Number(event.target.value)
                      setCropZoom(nextZoom)
                      if (cropFrameSize && cropImageSize) {
                        setCropOffset((currentOffset) =>
                          constrainCropOffset(
                            cropFrameSize,
                            cropImageSize,
                            nextZoom,
                            currentOffset,
                          ),
                        )
                      }
                    }}
                  />
                </div>
              )}

              <p className="mt-5 text-sm leading-6 text-brand-gray">
                Choose avatar or background, select an image, then drag inside
                the editor to crop the visible area.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-brand-mint bg-white px-4 text-sm font-semibold text-brand-mint transition hover:bg-brand-mint hover:text-white"
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                >
                  <ImagePlus className="h-4 w-4" />
                  Choose photo
                </button>

                <div className="flex gap-3">
                  <button
                    className="h-10 rounded-md border border-gray-200 bg-white px-4 text-sm font-semibold text-[#704635] transition hover:bg-gray-50"
                    type="button"
                    onClick={closePhotoModal}
                  >
                    Cancel
                  </button>
                  <button
                    className="h-10 rounded-md bg-brand-mint px-5 text-sm font-semibold text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={!selectedImageFile || Boolean(uploadingImageType)}
                    type="button"
                    onClick={handleSaveImage}
                  >
                    {uploadingImageType ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>

            <input
              ref={imageInputRef}
              accept="image/*"
              className="hidden"
              type="file"
              onChange={handleImageChange}
            />
          </div>
        </div>
      )}
    </main>
  )
}

function EmptyPanel({
  description,
  icon: Icon,
  title,
}: {
  description: string
  icon: typeof ShoppingBag
  title: string
}) {
  return (
    <div className="pt-5">
      <div className="rounded-md border border-dashed border-[#D7BFA6] bg-[#FFFCF8] p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-brand-beige text-[#704635]">
          <Icon className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-base font-bold text-[#704635]">{title}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-gray">
          {description}
        </p>
      </div>
    </div>
  )
}

function SettingToggle({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean
  disabled?: boolean
  label: string
  onChange: (value: boolean) => void
}) {
  const inputId = useId()

  return (
    <label
      className="flex cursor-pointer items-center justify-between gap-4 p-4 text-sm font-semibold text-[#704635]"
      htmlFor={inputId}
    >
      <span>{label}</span>
      <input
        checked={checked}
        className="h-5 w-5 accent-brand-mint"
        disabled={disabled}
        id={inputId}
        type="checkbox"
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  )
}

function ResellRequestList({
  onViewDetails,
  requests,
}: {
  onViewDetails: (request: ResellRequest) => void
  requests: ResellRequest[]
}) {
  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <article
          key={request.id}
          className="rounded-md border border-[#E7D6C4] bg-white p-4"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[#704635]">
                  Request #{request.code}
                </h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getResellStatusClassName(
                    request.status,
                  )}`}
                >
                  {getResellStatusLabel(request.status)}
                </span>
              </div>
              <p className="mt-2 truncate text-sm text-brand-gray">
                {request.product_name} ·{' '}
                {request.type === 'trade_in' ? 'Trade-in' : 'Resell'}
              </p>
              <p className="mt-1 text-xs text-[#8A6A58]">
                {formatDate(request.createdAt)}
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-sm font-bold text-[#704635]">
                {request.admin_price !== null &&
                request.admin_price !== undefined
                  ? formatPrice(getResellTotalAmount(request))
                  : 'Waiting for offer'}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase text-brand-mint">
                Pickup:{' '}
                {getResellPickupEstimate(request)
                  ? formatDate(getResellPickupEstimate(request))
                  : 'Not updated'}
              </p>
              <button
                className="mt-3 rounded-md border border-brand-mint px-4 py-2 text-xs font-semibold text-brand-mint transition hover:bg-brand-mint hover:text-white"
                type="button"
                onClick={() => onViewDetails(request)}
              >
                View request
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

function ResellRequestDetailModal({
  onClose,
  onDecision,
  request,
  respondingId,
}: {
  onClose: () => void
  onDecision: (request: ResellRequest, decision: 'accept' | 'decline') => void
  request: ResellRequest
  respondingId: string | null
}) {
  const canRespond = request.status === 'approved'
  const isResponding = respondingId === request.id

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 px-4">
      <div className="max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-md bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#704635]">
              Resell request #{request.code}
            </h2>
            <p className="mt-1 text-xs text-[#8A6A58]">
              {formatDate(request.createdAt)}
            </p>
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            type="button"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {canRespond && (
            <section className="rounded-md border border-[#D7BFA6] bg-[#FFF8ED] p-4">
              <h3 className="text-sm font-bold text-[#704635]">
                Please confirm this offer
              </h3>
              <p className="mt-1 text-sm leading-6 text-brand-gray">
                Accept to let Anha create pickup tracking. Decline if you do not
                want to continue this request.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  className="rounded-md bg-brand-mint px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-mintHover disabled:opacity-60"
                  disabled={isResponding}
                  type="button"
                  onClick={() => onDecision(request, 'accept')}
                >
                  Accept offer
                </button>
                <button
                  className="rounded-md border border-[#BE123C] px-4 py-2 text-xs font-semibold text-[#BE123C] transition hover:bg-[#FFE4E6] disabled:opacity-60"
                  disabled={isResponding}
                  type="button"
                  onClick={() => onDecision(request, 'decline')}
                >
                  Decline
                </button>
              </div>
            </section>
          )}

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <OrderInfoTile
              label="Status"
              value={getResellStatusLabel(request.status)}
            />
            <OrderInfoTile
              label={request.type === 'trade_in' ? 'You pay' : 'Buyback price'}
              value={
                request.admin_price !== null &&
                request.admin_price !== undefined
                  ? formatPrice(Number(request.admin_price))
                  : 'Not updated'
              }
            />
            <OrderInfoTile
              label="Pickup fee"
              value={formatPrice(getResellPickupFee(request))}
            />
            <OrderInfoTile
              label="Total"
              value={formatPrice(getResellTotalAmount(request))}
            />
          </section>

          <section className="rounded-md border border-[#E7D6C4] p-4">
            <h3 className="text-sm font-bold text-[#704635]">
              Pickup tracking
            </h3>
            <p className="mt-1 text-xs text-brand-gray">
              Estimated pickup:{' '}
              {getResellPickupEstimate(request)
                ? formatDate(getResellPickupEstimate(request))
                : 'Not updated'}
            </p>
            <ResellRequestTimeline request={request} />
          </section>

          <section className="rounded-md border border-[#E7D6C4] p-4">
            <h3 className="text-sm font-bold text-[#704635]">Request detail</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <OrderInfoTile
                label="Product code"
                value={request.product_code}
              />
              <OrderInfoTile
                label="Product name"
                value={request.product_name}
              />
              <OrderInfoTile
                label="Request type"
                value={request.type === 'trade_in' ? 'Trade-in' : 'Resell'}
              />
              <OrderInfoTile
                label="Pickup address"
                value={request.pickup_address_text || 'Not updated'}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function ResellRequestTimeline({ request }: { request: ResellRequest }) {
  const events = [
    {
      key: 'submitted',
      label: 'Request submitted',
      description: 'We received your resell request.',
      status: 'done',
      occurredAt: request.createdAt,
    },
    {
      key: 'offer',
      label: 'Admin offer',
      description: 'Anha reviews the item and sends a price offer.',
      status: getResellOfferStatus(request.status),
      occurredAt: request.status !== 'pending' ? request.updatedAt : null,
    },
    {
      key: 'customer_confirmation',
      label: 'Customer confirmation',
      description: 'You accept or decline the offer.',
      status: getCustomerConfirmationStatus(request.status),
      occurredAt: request.customer_decision_at || null,
    },
    {
      key: 'pickup',
      label: 'Pickup / exchange',
      description: 'Anha visits the selected address to collect or exchange.',
      status: getResellPickupStatus(request.status),
      occurredAt: getResellPickupEstimate(request),
    },
  ]

  return (
    <div className="mt-4 space-y-4">
      {events.map((event, index) => {
        const isLast = index === events.length - 1
        return (
          <div key={event.key} className="relative flex gap-3">
            {!isLast && (
              <div className="absolute left-4 top-9 h-[calc(100%-1rem)] w-px bg-[#E7D6C4]" />
            )}
            <div
              className={`z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${getWebhookStepClassName(
                event.status,
              )}`}
            >
              {getWebhookStepIcon(event.status)}
            </div>
            <div className="min-w-0 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[#704635]">
                  {event.label}
                </p>
                <span className="rounded-full bg-[#FFFCF8] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#8A6A58]">
                  {event.status}
                </span>
              </div>
              <p className="mt-1 text-sm leading-6 text-brand-gray">
                {event.description}
              </p>
              <p className="mt-1 text-xs text-[#8A6A58]">
                {event.occurredAt ? formatDate(event.occurredAt) : 'Waiting'}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function getResellOfferStatus(status?: string) {
  if (status === 'pending') return 'upcoming'
  if (status === 'rejected') return 'failed'
  return 'done'
}

function getCustomerConfirmationStatus(status?: string) {
  if (status === 'customer_accepted' || status === 'completed') return 'done'
  if (status === 'customer_declined') return 'failed'
  if (status === 'approved') return 'active'
  return 'upcoming'
}

function getResellPickupStatus(status?: string) {
  if (status === 'completed') return 'done'
  if (status === 'customer_accepted') return 'active'
  return 'upcoming'
}

function OrderHistoryList({
  orders,
  payingOrderId,
  onContinuePayment,
  onViewDetails,
}: {
  orders: Order[]
  payingOrderId: string | null
  onContinuePayment: (order: Order) => void
  onViewDetails: (order: Order) => void
}) {
  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const orderId = order.public_id || order.id
        const isPaying = payingOrderId === orderId
        const showPaymentButton = canContinuePayment(order)

        return (
          <article
            key={orderId}
            className="rounded-md border border-[#E7D6C4] bg-white p-4"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-[#704635]">
                    Order #{order.code || order.public_id}
                  </h3>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusClassName(
                      order.status,
                    )}`}
                  >
                    {getOrderStatusLabel(order.status)}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm text-brand-gray">
                  {getOrderItemsText(order)}
                </p>
                <p className="mt-1 text-xs text-[#8A6A58]">
                  {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="shrink-0 text-left sm:text-right">
                <p className="text-sm font-bold text-[#704635]">
                  {formatPrice(order.totalAmount || 0)}
                </p>
                <p className="mt-1 text-xs text-brand-gray">
                  Shipping: {formatPrice(getOrderShippingFee(order))}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase text-brand-mint">
                  {order.payment_status || order.payment_method || 'Payment'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 sm:justify-end">
                  {showPaymentButton && (
                    <button
                      className="rounded-md bg-brand-mint px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={isPaying}
                      type="button"
                      onClick={() => onContinuePayment(order)}
                    >
                      {isPaying ? 'Opening...' : 'Pay now'}
                    </button>
                  )}
                  <button
                    className="rounded-md border border-brand-mint px-4 py-2 text-xs font-semibold text-brand-mint transition hover:bg-brand-mint hover:text-white"
                    type="button"
                    onClick={() => onViewDetails(order)}
                  >
                    View details
                  </button>
                </div>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function OrderDetailModal({
  isLoadingWebhook,
  order,
  payingOrderId,
  webhook,
  onClose,
  onContinuePayment,
}: {
  isLoadingWebhook: boolean
  order: Order
  payingOrderId: string | null
  webhook: OrderWebhook | null
  onClose: () => void
  onContinuePayment: (order: Order) => void
}) {
  const orderId = order.public_id || order.id
  const isPaying = payingOrderId === orderId
  const showPaymentButton = canContinuePayment(order)

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 px-4">
      <div className="max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-md bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#704635]">
              Order #{order.code || order.public_id}
            </h2>
            <p className="mt-1 text-xs text-[#8A6A58]">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            type="button"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {showPaymentButton && (
            <section className="flex flex-col gap-3 rounded-md border border-[#D7BFA6] bg-[#FFF8ED] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#704635]">
                  Payment is still pending
                </h3>
                <p className="mt-1 text-sm text-brand-gray">
                  Continue to the payment gateway to complete this order.
                </p>
              </div>
              <button
                className="h-10 rounded-md bg-brand-mint px-5 text-sm font-semibold text-white transition hover:bg-brand-mintHover disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isPaying}
                type="button"
                onClick={() => onContinuePayment(order)}
              >
                {isPaying ? 'Opening...' : 'Pay now'}
              </button>
            </section>
          )}

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <OrderInfoTile
              label="Product price"
              value={formatPrice(getOrderItemsSubtotal(order))}
            />
            <OrderInfoTile
              label="Shipping fee"
              value={formatPrice(getOrderShippingFee(order))}
            />
            <OrderInfoTile
              label="Total"
              value={formatPrice(order.totalAmount || 0)}
            />
            <OrderInfoTile
              label="Status"
              value={getOrderStatusLabel(order.status)}
            />
          </section>

          <section className="rounded-md border border-[#E7D6C4] p-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#704635]">
                  Shipping progress
                </h3>
                <p className="mt-1 text-xs text-brand-gray">
                  Estimated delivery:{' '}
                  {webhook?.estimated_delivery_at
                    ? formatDate(webhook.estimated_delivery_at)
                    : 'Not updated'}
                </p>
              </div>
              <span className="rounded-full bg-[#F4DFC6] px-3 py-1 text-xs font-semibold text-[#704635]">
                Webhook
              </span>
            </div>

            {isLoadingWebhook ? (
              <SectionLoader className="mt-4 py-6" />
            ) : (
              <OrderWebhookTimeline webhook={webhook} />
            )}
          </section>

          <section className="rounded-md border border-[#E7D6C4] p-4">
            <h3 className="text-sm font-bold text-[#704635]">Items</h3>
            <div className="mt-3 space-y-3">
              {(order.items || []).map((item) => {
                const name = getOrderItemName(item)
                const image = getOrderItemImage(item)

                return (
                  <div key={item.id} className="flex gap-3">
                    <img
                      alt={name}
                      className="h-16 w-16 rounded-md object-cover"
                      src={optimizeCloudinaryUrl(image)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#704635]">
                        {name}
                      </p>
                      <p className="mt-1 text-xs text-brand-gray">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#704635]">
                      {formatPrice(
                        Number(item.origin_price || 0) * item.quantity,
                      )}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function getWebhookStepClassName(status: string) {
  if (status === 'done') return 'border-brand-mint bg-brand-mint text-white'
  if (status === 'active') return 'border-[#D7BFA6] bg-[#FFF8ED] text-[#B45309]'
  if (status === 'failed') return 'border-[#FFE4E6] bg-[#FFE4E6] text-[#BE123C]'
  return 'border-[#E7D6C4] bg-white text-[#B9A797]'
}

function getWebhookStepIcon(status: string) {
  if (status === 'done') return <CheckCircle2 className="h-4 w-4" />
  if (status === 'failed') return <X className="h-4 w-4" />
  return <Clock3 className="h-4 w-4" />
}

function OrderWebhookTimeline({ webhook }: { webhook: OrderWebhook | null }) {
  const events = webhook?.events || []

  if (!events.length) {
    return (
      <p className="mt-4 text-sm text-brand-gray">
        Shipping progress is not available for this order yet.
      </p>
    )
  }

  return (
    <div className="mt-4 space-y-4">
      {events.map((event, index) => {
        const isLast = index === events.length - 1
        return (
          <div key={event.key} className="relative flex gap-3">
            {!isLast && (
              <div className="absolute left-4 top-9 h-[calc(100%-1rem)] w-px bg-[#E7D6C4]" />
            )}
            <div
              className={`z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${getWebhookStepClassName(
                event.status,
              )}`}
            >
              {getWebhookStepIcon(event.status)}
            </div>
            <div className="min-w-0 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[#704635]">
                  {event.label}
                </p>
                <span className="rounded-full bg-[#FFFCF8] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#8A6A58]">
                  {event.status}
                </span>
              </div>
              <p className="mt-1 text-sm leading-6 text-brand-gray">
                {event.description}
              </p>
              <p className="mt-1 text-xs text-[#8A6A58]">
                {event.occurredAt ? formatDate(event.occurredAt) : 'Waiting'}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function OrderInfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[#F0E1D2] bg-[#FFFCF8] p-3">
      <p className="text-xs font-semibold uppercase text-[#8A6A58]">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-[#704635]">
        {value}
      </p>
    </div>
  )
}

function RecentProductsList({ products }: { products: Product[] }) {
  return (
    <div className="space-y-3">
      {products.map((product) => (
        <ProductListItem
          key={product.public_id || product.id}
          product={product}
        />
      ))}
    </div>
  )
}

function ProfileReviewsList({ reviews }: { reviews: ProfileReview[] }) {
  return (
    <div className="space-y-3">
      {reviews.map((review) => {
        const { product } = review
        const productImage =
          product?.image_url ||
          product?.images?.[0]?.image_url ||
          '/placeholder.webp'
        const rating = Number(review.rate?.value || 0)

        return (
          <article
            key={review.id}
            className="rounded-md border border-[#E7D6C4] bg-white p-4"
          >
            <div className="flex gap-4">
              {product ? (
                <Link
                  className="shrink-0"
                  href={ROUTES.productDetail(product.public_id)}
                >
                  <img
                    alt={product.name}
                    className="h-20 w-20 rounded-md object-cover"
                    src={optimizeCloudinaryUrl(productImage)}
                  />
                </Link>
              ) : (
                <div className="h-20 w-20 shrink-0 rounded-md bg-brand-beige" />
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    {product ? (
                      <Link
                        className="block truncate text-sm font-bold text-[#704635] hover:text-brand-mint"
                        href={ROUTES.productDetail(product.public_id)}
                      >
                        {product.name}
                      </Link>
                    ) : (
                      <p className="text-sm font-bold text-[#704635]">
                        Product no longer available
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <StarRating rating={rating} />
                      <span className="text-xs font-semibold text-[#8A6A58]">
                        {rating ? `${rating}/5` : 'No rating'}
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 text-xs text-[#8A6A58]">
                    {formatDate(review.createdAt)}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-[#704635]">
                  {review.content}
                </p>

                {product && (
                  <div className="mt-4">
                    <Link
                      className="inline-flex h-9 items-center rounded-md border border-brand-mint px-4 text-xs font-semibold text-brand-mint transition hover:bg-brand-mint hover:text-white"
                      href={`${ROUTES.productDetail(
                        product.public_id,
                      )}#review-${review.id}`}
                    >
                      To review
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

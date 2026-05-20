'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { roomModel } from '@/services/models/roomsetModel'
import { Pagination } from '@/components/Pagination'
import { ROUTES } from '@/constants/routes'
import { RoomSet, RoomType } from '@/types/model/roomset'
import { CartItemType, PaginationData } from '@/types'
import AddToCartButton from '@/components/ProductCard/AddToCartButton'
import { normalizePaginationData } from '@/utils/pagination-response'

const PAGE_SIZE = 3
type RoomTypeFilter = RoomType | 'all'

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  [RoomType.LIVING_ROOM]: 'Living Room',
  [RoomType.BED_ROOM]: 'Bedroom',
  [RoomType.DINING_ROOM]: 'Dining Room',
  [RoomType.HOME_OFFICE]: 'Home Office',
}

function toSafeNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function getQueryRoomType(value: string | null): RoomTypeFilter {
  if (!value) return 'all'
  if (Object.values(RoomType).includes(value as RoomType)) {
    return value as RoomType
  }
  return 'all'
}

function getRoomCover(room: RoomSet): string {
  const sorted = [...(room.images || [])].sort(
    (a, b) => toSafeNumber(a.order) - toSafeNumber(b.order),
  )
  return sorted[0]?.image_url || '/placeholder.webp'
}

function getProductCover(product: any): string {
  const sorted = [...(product?.images || [])].sort(
    (a, b) => toSafeNumber(a?.order) - toSafeNumber(b?.order),
  )
  return sorted[0]?.image_url || product?.image_url || '/placeholder.webp'
}

function getIncludedProducts(room: RoomSet) {
  return (room.products || []).filter((item) => item?.product)
}

function RoomCard({ room }: { room: RoomSet }) {
  const cover = getRoomCover(room)
  const includedProducts = getIncludedProducts(room)

  return (
    <article className="flex flex-col gap-6 sm:gap-8 lg:grid lg:grid-cols-12 pb-10 sm:pb-12 lg:pb-14 mb-10 sm:mb-12 lg:mb-14">
      {/* Hình ảnh */}
      <Link
        className="relative w-full lg:col-span-8 aspect-[16/11] sm:aspect-[16/10] lg:aspect-auto lg:h-full bg-[#EDE8DF] overflow-hidden shrink-0"
        href={ROUTES.roomDetail(room.public_id)}
      >
        <img
          alt={room.name}
          className="w-full h-full object-cover"
          src={cover}
        />
      </Link>

      {/* Nội dung chi tiết */}
      <div className="flex flex-col w-full lg:col-span-4">
        <Link
          className="text-xl sm:text-2xl leading-tight font-bold text-[#000000] font-serif mb-4 hover:underline"
          href={ROUTES.roomDetail(room.public_id)}
        >
          {room.name}
        </Link>

        <p className="text-sm sm:text-base leading-relaxed text-[#000000] text-justify mb-6 line-clamp-4">
          {room.description || 'No description'}
        </p>

        <div className="flex items-center gap-3 sm:gap-4 mb-4">
          <span className="text-lg sm:text-xl leading-relaxed font-semibold text-[#3A3A3A]">
            {toSafeNumber(room.origin_price).toLocaleString('vi-VN')}{' '}
            {room.currency || 'VND'}
          </span>
          {/* Giả lập giá gạch ngang theo thiết kế */}
          <span className="text-sm sm:text-base leading-relaxed text-[#B0B0B0] line-through">
            {toSafeNumber(room.origin_price * 1.3).toLocaleString('vi-VN')}{' '}
            {room.currency || 'VND'}
          </span>
        </div>

        {/* Giả lập Rating UI theo thiết kế */}
        <div className="flex items-center gap-2 mb-8">
          <div className="flex text-[#F6E958] text-lg sm:text-xl tracking-widest">
            ★★★★★
          </div>
          <span className="text-sm sm:text-base leading-relaxed text-[#000000]">
            (167)
          </span>
        </div>

        <h4 className="text-lg sm:text-xl leading-relaxed font-bold text-[#000000] mb-5">
          What's Included
        </h4>

        <div className="grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-4 sm:gap-y-5 mb-8 sm:mb-10">
          {includedProducts.slice(0, 4).map((item) => (
            <Link
              key={`${room.id}-${item.product_id}`}
              className="flex items-start gap-1.5 sm:gap-2 hover:opacity-80 transition-opacity"
              href={
                item.product?.public_id
                  ? ROUTES.productDetail(item.product.public_id)
                  : ROUTES.PRODUCTS
              }
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 bg-gray-50 overflow-hidden">
                <img
                  alt={item.product?.name || 'Product'}
                  className="w-full h-full object-cover"
                  src={getProductCover(item.product)}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs leading-relaxed text-[#000000] underline mb-1 line-clamp-2">
                  {item.product?.name || 'Unknown product'}
                </span>
                <span className="text-xs leading-relaxed text-[#939393]">
                  Qty: {toSafeNumber(item.quantity, 1)}
                </span>
              </div>
            </Link>
          ))}

          {includedProducts.length === 0 && (
            <p className="text-[12px] text-[#939393] col-span-2">
              No products assigned.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4 mt-auto">
          <Link
            className="flex items-center justify-center w-full bg-[#66C19D] text-[#FDF4E8] py-2.5 sm:py-3 text-sm sm:text-base leading-relaxed transition-colors hover:bg-[#59AD8D]"
            href={ROUTES.roomDetail(room.public_id)}
          >
            View detail
          </Link>

          <AddToCartButton
            buttonClass="
              w-full
              bg-white
              text-brand-mint
              py-2.5 
              sm:py-3
              text-sm
              sm:text-base
              rounded-sm
              hover:bg-gray-100
            "
            item={room}
            quantity={1}
            type={CartItemType.ROOMSET}
          />
        </div>
      </div>
    </article>
  )
}

export default function RoomListPage() {
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // const [allRooms, setAllRooms] = useState<RoomSet[]>([])
  const [paginatedRooms, setPaginatedRooms] =
    useState<PaginationData<RoomSet>>()
  const [page, setPage] = useState(1)

  const activeType = useMemo(
    () => getQueryRoomType(searchParams.get('type')),
    [searchParams],
  )

  // // Fetch tất cả rooms cho explore section
  // useEffect(() => {
  //   const loadAllRooms = async () => {
  //     const [data, requestError] = await roomModel.getAll()
  //     if (!requestError && data) {
  //       setAllRooms(data)
  //     }
  //   }
  //   loadAllRooms()
  // }, [])

  // Fetch paginated rooms based on filter và page
  useEffect(() => {
    const loadPaginatedRooms = async () => {
      setLoading(true)
      setError(null)

      const filterParams = activeType !== 'all' ? { room_type: activeType } : {}

      const [data, requestError] = await roomModel.getAll({
        page,
        limit: PAGE_SIZE,
        ...filterParams,
      })

      if (requestError) {
        setError(requestError.message || 'Failed to load room sets')
        setPaginatedRooms(undefined)
      } else if (data) {
        setPaginatedRooms(
          normalizePaginationData<RoomSet>(data, {
            page,
            limit: PAGE_SIZE,
          }),
        )
      }

      setLoading(false)
    }

    loadPaginatedRooms()
  }, [activeType, page])

  useEffect(() => {
    setPage(1)
  }, [activeType])

  // const exploreItems = useMemo(() => buildExploreItems(allRooms), [allRooms])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FCF8F3]">
        <p className="text-[#000000] font-medium">Loading room sets...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[#FCF8F3]">
        <p className="text-red-500 font-medium">{error}</p>
        <Link className="text-[#66C19D] underline" href={ROUTES.HOME}>
          Back to home
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-[#FCF8F3] min-h-screen text-[#000000] font-sans">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-6">
        {/* Tiêu đề trang */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl leading-tight sm:leading-[1.3] font-semibold font-serif text-center mb-8 sm:mb-10">
          {activeType === 'all'
            ? 'Room Sets'
            : `${ROOM_TYPE_LABELS[activeType]} Sets`}
        </h1>

        {!paginatedRooms || paginatedRooms.data.length === 0 ? (
          <div className="max-w-7xl mx-auto py-16 sm:py-20 text-center">
            <p className="text-[#000000] font-medium text-base sm:text-lg">
              No room sets found.
            </p>
            <p className="text-[#616161] text-sm sm:text-base mt-2">
              Please try another room type filter.
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {paginatedRooms.data.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}

        {/* Phân trang */}
        {paginatedRooms && paginatedRooms.meta.totalPages > 1 && (
          <div className="mb-14 sm:mb-20 lg:mb-24">
            <Pagination
              currentPage={page}
              scrollToTop={false}
              totalPages={paginatedRooms.meta.totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </section>

      {/* Component Explore Categories được giữ nguyên, chỉ đảm bảo đúng file */}
      {/* <CategoryExplore items={exploreItems} /> */}
    </div>
  )
}

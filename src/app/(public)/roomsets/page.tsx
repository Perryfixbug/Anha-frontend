'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { roomModel } from '@/services/models/roomsetModel'
import { Pagination } from '@/components/Pagination'
import { ROUTES } from '@/constants/routes'
import { RoomSet, RoomType } from '@/types/model/roomset'
import { PaginationData } from '@/types'
import { normalizePaginationData } from '@/utils/pagination-response'
import { RoomSetCard } from '@/components/RoomSetCard'

const PAGE_SIZE = 3
type RoomTypeFilter = RoomType | 'all'

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  [RoomType.LIVING_ROOM]: 'Living Room',
  [RoomType.BED_ROOM]: 'Bedroom',
  [RoomType.DINING_ROOM]: 'Dining Room',
  [RoomType.HOME_OFFICE]: 'Home Office',
}

function getQueryRoomType(value: string | null): RoomTypeFilter {
  if (!value) return 'all'
  // Normalize incoming query value: accept hyphens, spaces or underscores
  const normalized = String(value).toLowerCase().replace(/[-\s]/g, '_')
  if (Object.values(RoomType).includes(normalized as RoomType)) {
    return normalized as RoomType
  }
  return 'all'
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
              <RoomSetCard key={room.id} room={room} />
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

'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Home,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { roomModel } from '@/services/models/roomModel'
import { Room, RoomType } from '@/types'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { Pagination } from '@/components/Pagination'

const PAGE_SIZE = 10

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  [RoomType.LIVING_ROOM]: 'Living Room',
  [RoomType.BED_ROOM]: 'Bed Room',
  [RoomType.DINING_ROOM]: 'Dining Room',
  [RoomType.HOME_OFFICE]: 'Home Office',
}

// --- SUB-COMPONENTS ---
const RoomHeader = ({ onAddClick }: { onAddClick: () => void }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6">
    <div>
      <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
        Kho bộ phòng
      </h1>
      <p className="text-slate-500 font-medium">
        Quản lý bộ sưu tập nội thất theo loại phòng.
      </p>
    </div>
    <button
      className="flex items-center gap-2 rounded-lg bg-brand-mint px-6 py-4 text-sm font-black text-white hover:bg-brand-mint/90 transition-all"
      onClick={onAddClick}
    >
      <Plus className="h-5 w-5 stroke-[3px]" /> THÊM MỚI
    </button>
  </div>
)

interface RoomSearchProps {
  value: string
  onChange: (value: string) => void
  roomTypeFilter: string
  onRoomTypeChange: (roomType: string) => void
}

const RoomSearch = ({
  value,
  onChange,
  roomTypeFilter,
  onRoomTypeChange,
}: RoomSearchProps) => (
  <div className="rounded-md border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-4">
    <div className="relative flex-1">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
      <span className="sr-only">Tim kiem bo phong</span>
      <input
        aria-label="Tìm kiếm bộ phòng"
        className="w-full rounded-md border border-slate-100 bg-slate-50 py-4 pl-12 pr-4 text-sm font-medium focus:border-brand-mint focus:outline-none transition-all"
        id="searchRoom"
        placeholder="Tim kiem bo phong..."
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
    <div className="sm:w-64 relative">
      <span className="sr-only">Lọc theo loại phòng</span>
      <select
        aria-label="Lọc theo loại phòng"
        className="w-full rounded-md border border-slate-100 bg-slate-50 py-4 px-5 text-sm font-bold text-slate-700 focus:border-brand-mint focus:outline-none transition-all appearance-none cursor-pointer"
        id="filterRoomType"
        value={roomTypeFilter}
        onChange={(e) => onRoomTypeChange(e.target.value)}
      >
        <option value="">Tất cả loại phòng</option>
        {Object.entries(ROOM_TYPE_LABELS).map(([type, label]) => (
          <option key={type} value={type}>
            {label}
          </option>
        ))}
      </select>
      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg
          className="h-4 w-4 text-slate-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  </div>
)

interface RoomTableProps {
  rooms: Room[]
  loading: boolean
  onEdit: (room: Room) => void
  onDelete: (room: Room) => void
}

const RoomTable = ({ rooms, loading, onEdit, onDelete }: RoomTableProps) => {
  const columns = useMemo(
    () => [
      {
        name: 'Bộ phòng',
        render: (room: Room) => (
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-slate-100 flex items-center justify-center border border-slate-200">
              <Home className="h-6 w-6 text-slate-400" />
            </div>
            <div>
              <p className="font-bold text-slate-900">{room.name}</p>
              <p className="text-xs text-slate-500 font-medium uppercase">
                Code: {room.code}
              </p>
            </div>
          </div>
        ),
      },
      {
        name: 'Loại phòng',
        render: (room: Room) => (
          <div className="flex items-center gap-1.5 font-semibold text-slate-600">
            {ROOM_TYPE_LABELS[room.room_type] || 'Không xác định'}
          </div>
        ),
      },
      {
        name: 'Giá tiêu chuẩn',
        render: (room: Room) => (
          <div className="space-y-0.5">
            <p className="font-bold text-slate-900">
              {Number(room.origin_price)?.toLocaleString('vi-VN')}{' '}
              {room.currency}
            </p>
            {room.room_discount > 0 && (
              <Badge className="text-[10px]" type="error">
                -{room.room_discount}%
              </Badge>
            )}
          </div>
        ),
      },
      {
        name: 'Tình trạng',
        render: (room: Room) => (
          <div className="space-y-1">
            <Badge type={room.available ? 'success' : 'error'}>
              {room.available ? 'Có sẵn' : 'Không khả dụng'}
            </Badge>
            <p className="text-[10px] text-slate-500 font-medium">
              ⭐ {Number(room?.rate ?? 0).toFixed(1)}
            </p>
          </div>
        ),
      },
      {
        name: '',
        className: 'text-right',
        render: (room: Room) => (
          <div className="flex items-center justify-end gap-2">
            <button
              aria-label="Sửa bộ phòng"
              className="p-2 text-slate-400 hover:text-brand-mint transition-colors"
              onClick={() => onEdit(room)}
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              aria-label="Xóa bộ phòng"
              className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
              onClick={() => onDelete(room)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete],
  )

  return <Table columns={columns} data={rooms} isFirstLoading={loading} />
}

const RoomFormDialog = ({
  isOpen,
  onOpenChange,
  selectedRoom,
  onSuccess,
}: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const form = e.currentTarget
    const formData = new FormData(form)
    const rawData: any = {}
    formData.forEach((value, key) => {
      rawData[key] = value
    })

    try {
      const roomData: any = {
        name: String(rawData.name).trim(),
        description: String(rawData.description).trim() || null,
        room_type: rawData.room_type as RoomType,
        origin_price: Number(rawData.origin_price) || 0,
        currency: String(rawData.currency) || 'VND',
        room_discount: Number(rawData.room_discount) || 0,
        rate: Number(rawData.rate) || 5.0,
        available: rawData.available === 'on',
      }

      if (!roomData.name) {
        toast.error('Vui lòng nhập tên bộ phòng!')
        setIsSubmitting(false)
        return
      }

      if (roomData.origin_price < 0) {
        toast.error('Giá tiêu chuẩn không được âm!')
        setIsSubmitting(false)
        return
      }

      if (selectedRoom) {
        const [, err] = await roomModel.update(
          roomData,
          String(selectedRoom.id),
        )
        if (err) throw new Error(err.message || 'Cập nhật thất bại')
        toast.success('Cập nhật thành công!')
      } else {
        const [, err] = await roomModel.create(roomData as any)
        if (err) throw new Error(err.message || 'Thêm mới thất bại')
        toast.success('Thêm mới thành công!')
      }

      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-2xl p-0 overflow-hidden border-none shadow-lg"
      >
        <DialogTitle className="sr-only">
          {selectedRoom ? 'Cập nhật' : 'Thêm mới'} bộ phòng
        </DialogTitle>
        <div className="bg-white p-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-slate-900 uppercase">
                {selectedRoom ? 'Cập nhật' : 'Thêm mới'} bộ phòng
              </h2>
              <button
                aria-label="Đóng form"
                type="button"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-6 w-6 text-slate-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                  Tên bộ phòng *
                </p>
                <input
                  aria-label="Tên bộ phòng"
                  className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                  defaultValue={selectedRoom?.name}
                  id="form-name"
                  name="name"
                  placeholder="VD: Modern Living Room Set"
                  required
                />
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                  Mô tả
                </p>
                <textarea
                  aria-label="Mô tả"
                  className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all resize-none"
                  defaultValue={selectedRoom?.description}
                  id="form-description"
                  name="description"
                  placeholder="Mô tả chi tiết về bộ phòng..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Loại phòng *
                  </p>
                  <select
                    aria-label="Loại phòng"
                    className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    defaultValue={selectedRoom?.room_type}
                    id="form-room_type"
                    name="room_type"
                    required
                  >
                    <option value="">Chọn loại phòng</option>
                    {Object.entries(ROOM_TYPE_LABELS).map(([type, label]) => (
                      <option key={type} value={type}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Đánh giá (⭐)
                  </p>
                  <input
                    aria-label="Đánh giá"
                    className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    defaultValue={selectedRoom?.rate || 5.0}
                    id="form-rate"
                    max="5"
                    min="0"
                    name="rate"
                    step="0.1"
                    type="number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Giá tiêu chuẩn *
                  </p>
                  <input
                    aria-label="Giá tiêu chuẩn"
                    className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    defaultValue={selectedRoom?.origin_price}
                    id="form-origin_price"
                    min="0"
                    name="origin_price"
                    placeholder="0"
                    step="1000"
                    type="number"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Giảm giá (%)
                  </p>
                  <input
                    aria-label="Giảm giá (%)"
                    className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    defaultValue={selectedRoom?.room_discount || 0}
                    id="form-room_discount"
                    max="100"
                    min="0"
                    name="room_discount"
                    step="1"
                    type="number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
                    Loại tiền
                  </p>
                  <input
                    aria-label="Loại tiền"
                    className="w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all"
                    defaultValue={selectedRoom?.currency || 'VND'}
                    id="form-currency"
                    name="currency"
                  />
                </div>

                <div className="space-y-1 flex items-end">
                  <div className="flex items-center gap-3 cursor-pointer">
                    <input
                      aria-label="Có sẵn"
                      className="w-5 h-5 rounded border-2 border-slate-300 accent-brand-mint cursor-pointer"
                      defaultChecked={selectedRoom?.available !== false}
                      name="available"
                      type="checkbox"
                    />
                    <span className="text-sm font-bold text-slate-700">
                      Có sẵn
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                className="px-6 py-3 border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-all"
                type="button"
                onClick={() => onOpenChange(false)}
              >
                Hủy bỏ
              </button>
              <button
                className="px-6 py-3 bg-brand-mint text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-mint/90 transition-all flex items-center gap-2"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {selectedRoom ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const DeleteConfirmDialog = ({
  isOpen,
  onOpenChange,
  selectedRoom,
  onConfirm,
  isDeleting,
}: any) => (
  <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent
      aria-describedby={undefined}
      className="max-w-md border-none shadow-lg"
    >
      <DialogTitle className="sr-only">Xác nhận xóa bộ phòng</DialogTitle>
      <div className="p-8">
        <div className="flex gap-4 mb-6">
          <div className="h-12 w-12 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="h-6 w-6 text-rose-600" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Xóa bộ phòng</h2>
            <p className="text-sm text-slate-500 mt-1">
              Bạn có chắc muốn xóa "<strong>{selectedRoom?.name}</strong>"?
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 bg-slate-50 p-4 border border-slate-200 mb-6">
          Thao tác này không thể hoàn tác. Tất cả dữ liệu liên quan sẽ bị xóa.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            className="px-6 py-3 border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
          >
            Hủy bỏ
          </button>
          <button
            className="px-6 py-3 bg-rose-600 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-rose-700 transition-all flex items-center gap-2"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Xóa
          </button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
)

// --- MAIN PAGE ---
export default function AdminRoomPage() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadRooms = useCallback(async () => {
    setLoading(true)
    const [data, requestError] = await roomModel.getAllNoPaginate()

    if (requestError) {
      toast.error(requestError.message || 'Lỗi tải dữ liệu')
    } else if (data) {
      setRooms(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, roomTypeFilter])

  /* ---------- Filtering & Pagination ---------- */
  const normalizedSearchTerm = String(searchTerm || '').toLowerCase()

  const filteredRooms = rooms.filter((room) => {
    const roomName = String(room?.name || '').toLowerCase()
    const roomCode = String(room?.code || '').toLowerCase()

    const matchSearch =
      roomName.includes(normalizedSearchTerm) ||
      roomCode.includes(normalizedSearchTerm)
    const matchType = roomTypeFilter ? room.room_type === roomTypeFilter : true
    return matchSearch && matchType
  })

  const paginatedRooms = filteredRooms.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )
  const totalPages = Math.ceil(filteredRooms.length / PAGE_SIZE)

  /* ---------- Actions ---------- */
  const handleAddRoom = () => {
    setSelectedRoom(null)
    setIsFormOpen(true)
  }

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room)
    setIsFormOpen(true)
  }

  const handleDeleteRoom = (room: Room) => {
    setSelectedRoom(room)
    setIsDeleteOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedRoom) return
    setIsDeleting(true)

    const [, err] = await roomModel.delete(String(selectedRoom.id))
    if (err) {
      toast.error(err.message || 'Xóa thất bại')
    } else {
      toast.success('Xóa thành công!')
      setIsDeleteOpen(false)

      // Giữ UX nhất quán với trang product: nếu xóa item cuối của trang thì lùi trang.
      if (paginatedRooms.length === 1 && page > 1) {
        setPage((prev) => prev - 1)
      } else {
        loadRooms()
      }
    }
    setIsDeleting(false)
  }

  return (
    <div className="space-y-6 pb-20">
      <RoomHeader onAddClick={handleAddRoom} />
      <RoomSearch
        roomTypeFilter={roomTypeFilter}
        value={searchTerm}
        onChange={setSearchTerm}
        onRoomTypeChange={setRoomTypeFilter}
      />
      <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
        <RoomTable
          loading={loading}
          rooms={paginatedRooms}
          onDelete={handleDeleteRoom}
          onEdit={handleEditRoom}
        />
      </div>

      <Pagination
        currentPage={page}
        scrollToTop={false}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <RoomFormDialog
        isOpen={isFormOpen}
        selectedRoom={selectedRoom}
        onOpenChange={setIsFormOpen}
        onSuccess={loadRooms}
      />

      <DeleteConfirmDialog
        isDeleting={isDeleting}
        isOpen={isDeleteOpen}
        selectedRoom={selectedRoom}
        onConfirm={handleConfirmDelete}
        onOpenChange={setIsDeleteOpen}
      />
    </div>
  )
}

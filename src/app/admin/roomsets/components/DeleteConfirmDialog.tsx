'use client'

import { AlertCircle, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/Dialog'
import { RoomSet } from '@/types'

interface DeleteConfirmDialogProps {
  isOpen: boolean
  onOpenChange: (value: boolean) => void
  selectedRoom: RoomSet | null
  onConfirm: () => void
  isDeleting: boolean
}

export default function DeleteConfirmDialog({
  isOpen,
  onOpenChange,
  selectedRoom,
  onConfirm,
  isDeleting,
}: DeleteConfirmDialogProps) {
  return (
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
              <h2 className="text-xl font-black text-slate-900">
                Xóa bộ phòng
              </h2>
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
              type="button"
              onClick={() => onOpenChange(false)}
            >
              Hủy bỏ
            </button>
            <button
              className="px-6 py-3 bg-rose-600 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-rose-700 transition-all flex items-center gap-2"
              disabled={isDeleting}
              type="button"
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
}

'use client'

import { RefObject } from 'react'
import { Plus, Camera, X } from 'lucide-react'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

interface RoomImagePreviewItem {
  url: string
  id?: string
  public_id?: string
  file?: File
}

interface RoomImageGallerySectionProps {
  previews: RoomImagePreviewItem[]
  maxImages: number
  isEditMode: boolean
  fileInputRef: RefObject<HTMLInputElement>
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveImage: (index: number) => void
  previewAlt?: string
  uploadAriaLabel?: string
  editHintText?: string
}

export const RoomImageGallerySection = ({
  previews,
  maxImages,
  isEditMode,
  fileInputRef,
  onFileChange,
  onRemoveImage,
  previewAlt = 'Room preview',
  uploadAriaLabel = 'Upload file ảnh',
  editHintText,
}: RoomImageGallerySectionProps) => {
  return (
    <div className="md:col-span-2 bg-slate-50 border-r border-slate-200 p-8 overflow-y-auto">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-black text-slate-900">
          Gallery ({previews.length}/{maxImages})
        </h3>
        {!isEditMode && (
          <button
            className={`p-2 rounded-xl border border-slate-200 ${
              previews.length >= maxImages
                ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                : 'bg-white text-slate-600 hover:text-brand-mint'
            }`}
            disabled={previews.length >= maxImages}
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {previews.map((preview, idx) => (
          <div
            key={`${preview.id || 'new'}-${idx}`}
            className="relative aspect-square rounded-2xl bg-white border border-slate-200 overflow-hidden group"
          >
            <img
              alt={previewAlt}
              className="h-full w-full object-cover"
              src={optimizeCloudinaryUrl(preview.url)}
            />
            {!isEditMode && (
              <button
                aria-label={`Xóa ảnh ${idx + 1}`}
                className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/65 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 transition-all"
                type="button"
                onClick={() => onRemoveImage(idx)}
              >
                <X className="h-4 w-4" />
              </button>
            )}
            {idx === 0 && (
              <div className="absolute bottom-2 left-2 bg-brand-mint text-white text-[8px] font-black px-2 py-0.5 rounded-full">
                MAIN
              </div>
            )}
          </div>
        ))}

        {!isEditMode && previews.length < maxImages && (
          <button
            className="aspect-square border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:bg-brand-mint/5"
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera className="h-8 w-8 mb-2" />
            <span className="text-[10px] font-bold uppercase">Thêm ảnh</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        accept="image/*"
        aria-label={uploadAriaLabel}
        className="hidden"
        type="file"
        multiple
        onChange={onFileChange}
      />

      {isEditMode && editHintText && (
        <p className="text-[11px] text-slate-500 mt-4">{editHintText}</p>
      )}
    </div>
  )
}

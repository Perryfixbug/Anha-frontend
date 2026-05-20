'use client'

import Image from 'next/image'

export default function ProductGallery({
  productName,
  images,
  activeIndex,
  onChangeIndex,
}: {
  productName: string
  images: string[]
  activeIndex: number
  onChangeIndex: (index: number) => void
}) {
  const galleryMain = images[activeIndex] || '/placeholder.webp'

  return (
    <div className="space-y-4">
      <div className="relative w-full max-h-[520px] bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center aspect-[4/3]">
        <Image
          alt={productName}
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          src={galleryMain}
          fill
        />

        {images.length > 1 && (
          <>
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-600 hover:text-brand-mint transition-colors z-10"
              type="button"
              onClick={() =>
                onChangeIndex(
                  activeIndex === 0 ? images.length - 1 : activeIndex - 1,
                )
              }
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15 19l-7-7 7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-600 hover:text-brand-mint transition-colors z-10"
              type="button"
              onClick={() =>
                onChangeIndex(
                  activeIndex === images.length - 1 ? 0 : activeIndex + 1,
                )
              }
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
          </>
        )}

        {images.length > 0 && (
          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm z-10">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {images.map((img, index) => (
            <button
              key={img + index}
              className={`relative w-20 h-20 bg-gray-200 rounded cursor-pointer border-2 flex-shrink-0 overflow-hidden ${
                activeIndex === index
                  ? 'border-brand-mint'
                  : 'border-transparent hover:border-brand-mint'
              }`}
              type="button"
              onClick={() => onChangeIndex(index)}
            >
              <Image
                alt={`${productName} ${index + 1}`}
                className="object-cover"
                sizes="96px"
                src={img}
                fill
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

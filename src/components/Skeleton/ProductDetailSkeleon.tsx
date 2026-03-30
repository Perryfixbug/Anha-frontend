export default function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6 animate-pulse">
      {/* Breadcrumb */}
      <div className="h-4 w-60 bg-gray-200 rounded mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* LEFT - Images */}
        <div>
          {/* Main Image */}
          <div className="w-full h-[420px] bg-gray-200 rounded-xl" />

          {/* Thumbnails */}
          <div className="flex gap-3 mt-4">
            {[1, 2].map((i) => (
              <div key={i} className="w-20 h-20 bg-gray-200 rounded-md" />
            ))}
          </div>
        </div>

        {/* RIGHT - Product Info */}
        <div className="space-y-5">
          {/* Title */}
          <div className="h-8 w-3/4 bg-gray-200 rounded" />

          {/* SKU */}
          <div className="h-4 w-24 bg-gray-200 rounded" />

          {/* Rating */}
          <div className="flex gap-3">
            <div className="h-6 w-16 bg-gray-200 rounded" />
            <div className="h-6 w-40 bg-gray-200 rounded" />
          </div>

          {/* Price */}
          <div className="h-10 w-48 bg-gray-200 rounded" />

          {/* Material */}
          <div className="h-4 w-40 bg-gray-200 rounded" />

          {/* Quantity + Button */}
          <div className="flex gap-4 mt-4">
            <div className="h-12 w-32 bg-gray-200 rounded-lg" />
            <div className="h-12 flex-1 bg-gray-200 rounded-lg" />
          </div>

          {/* Stock */}
          <div className="h-4 w-32 bg-gray-200 rounded" />

          <div className="border-t pt-6 space-y-4">
            {/* Accordion sections */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-5 w-48 bg-gray-200 rounded" />
                <div className="h-4 w-full bg-gray-200 rounded" />
                <div className="h-4 w-5/6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HomePageSkeleton() {
  return (
    <div className="h-full bg-[#FCF8F3]">
      {/* ================= NAVBAR ================= */}
      <div className="h-20 bg-white border-b">
        <div className="container mx-auto h-full flex items-center justify-between px-4">
          {/* logo */}
          <div className="w-24 h-6 bg-gray-200 rounded animate-pulse" />

          {/* menu */}
          <div className="hidden md:flex gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-16 h-4 bg-gray-200 rounded animate-pulse"
              />
            ))}
          </div>

          {/* right actions */}
          <div className="flex gap-4 items-center">
            <div className="w-64 h-10 bg-gray-200 rounded-lg animate-pulse" />
            <div className="w-6 h-6 bg-gray-200 rounded-full animate-pulse" />
            <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
          </div>
        </div>
      </div>

      {/* ================= HERO ================= */}
      <div className="relative w-full h-[520px] overflow-hidden">
        {/* background image */}
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />

        {/* slider dots */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full bg-gray-300 animate-pulse"
            />
          ))}
        </div>

        {/* product card (right bottom) */}
        <div className="absolute bottom-16 right-24 bg-white rounded-lg shadow-md p-4 w-[300px] space-y-3">
          <div className="h-5 w-2/3 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse" />

          <div className="flex justify-between items-center">
            <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  )
}

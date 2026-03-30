export default function CartPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#F7F5F2] px-6 py-8">
      <div className="max-w-7xl mx-auto">
        {/* ===== Back button ===== */}
        <div className="h-5 w-40 bg-gray-200 rounded animate-pulse mb-6" />

        {/* ===== Title ===== */}
        <div className="h-10 w-32 bg-gray-200 rounded animate-pulse mb-6" />

        <div className="grid grid-cols-12 gap-8">
          {/* ================= LEFT CART ITEMS ================= */}
          <div className="col-span-8 space-y-6">
            {/* select all */}
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
              <div className="w-32 h-4 bg-gray-200 rounded animate-pulse" />
            </div>

            {[1, 2].map((item) => (
              <div
                key={item}
                className="bg-white p-6 rounded-lg flex gap-6 items-start animate-pulse"
              >
                {/* checkbox */}
                <div className="w-5 h-5 bg-gray-200 rounded mt-4" />

                {/* image */}
                <div className="w-36 h-36 bg-gray-200 rounded-lg" />

                {/* content */}
                <div className="flex-1 space-y-3">
                  <div className="h-6 w-60 bg-gray-200 rounded" />
                  <div className="h-4 w-72 bg-gray-200 rounded" />

                  {/* price */}
                  <div className="flex gap-4">
                    <div className="h-6 w-28 bg-gray-200 rounded" />
                    <div className="h-5 w-24 bg-gray-200 rounded" />
                  </div>

                  {/* rating */}
                  <div className="h-4 w-40 bg-gray-200 rounded" />

                  {/* delivery */}
                  <div className="h-4 w-36 bg-gray-200 rounded" />

                  {/* actions */}
                  <div className="flex items-center gap-6 pt-2">
                    <div className="w-28 h-10 bg-gray-200 rounded-lg" />
                    <div className="h-4 w-32 bg-gray-200 rounded" />
                  </div>
                </div>

                {/* delete icon */}
                <div className="w-6 h-6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>

          {/* ================= ORDER SUMMARY ================= */}
          <div className="col-span-4">
            <div className="bg-white rounded-lg p-6 space-y-6 animate-pulse">
              <div className="h-6 w-40 bg-gray-200 rounded" />

              {/* rows */}
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between">
                  <div className="h-4 w-32 bg-gray-200 rounded" />
                  <div className="h-4 w-16 bg-gray-200 rounded" />
                </div>
              ))}

              <div className="border-t pt-4 flex justify-between">
                <div className="h-5 w-20 bg-gray-200 rounded" />
                <div className="h-5 w-16 bg-gray-200 rounded" />
              </div>

              {/* promo */}
              <div className="space-y-3">
                <div className="h-4 w-40 bg-gray-200 rounded" />
                <div className="flex gap-2">
                  <div className="flex-1 h-10 bg-gray-200 rounded" />
                  <div className="w-20 h-10 bg-gray-200 rounded" />
                </div>
              </div>

              {/* checkout button */}
              <div className="h-14 bg-gray-200 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

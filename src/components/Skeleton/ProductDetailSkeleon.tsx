import { SkeletonBone } from './shared'

export default function ProductDetailSkeleton() {
  return (
    <main className="min-h-screen bg-[#FCFAF6]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-10">
        <SkeletonBone className="mb-4 h-3 w-72 max-w-full" />

        <div className="mt-4 grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="space-y-4">
            <SkeletonBone className="aspect-[4/3] w-full max-h-[520px] rounded-lg" />
            <div className="flex gap-4 overflow-hidden pb-2">
              {[1, 2, 3, 4].map((i) => (
                <SkeletonBone
                  key={i}
                  className="h-20 w-20 shrink-0 rounded border-2 border-transparent"
                />
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col gap-4">
            <SkeletonBone className="h-10 w-4/5" />
            <SkeletonBone className="h-3 w-24" />

            <div className="flex items-center gap-3">
              <SkeletonBone className="h-7 w-14 rounded" />
              <SkeletonBone className="h-7 w-44 rounded" />
            </div>

            <div className="flex items-baseline gap-3">
              <SkeletonBone className="h-8 w-36" />
              <SkeletonBone className="h-5 w-24" />
            </div>

            <SkeletonBone className="h-4 w-56" />

            <div className="mt-4 flex h-12 items-center gap-4">
              <SkeletonBone className="h-full w-32 rounded-md" />
              <SkeletonBone className="h-full flex-1 rounded-md" />
            </div>

            <SkeletonBone className="h-4 w-32" />

            <div className="mt-8 space-y-0 border-t border-gray-200">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between border-b border-gray-200 py-4"
                >
                  <SkeletonBone className="h-5 w-40" />
                  <SkeletonBone className="h-5 w-5 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

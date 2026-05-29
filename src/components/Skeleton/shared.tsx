import cx from 'classnames'

export function SkeletonBone({ className }: { className?: string }) {
  return (
    <div
      className={cx('animate-pulse rounded-md bg-[#E7D6C4]/55', className)}
      aria-hidden
    />
  )
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cx('flex flex-col overflow-hidden bg-[#F4F5F7]', className)}
    >
      <SkeletonBone className="aspect-square w-full rounded-none" />
      <div className="space-y-2 p-4">
        <SkeletonBone className="h-4 w-4/5" />
        <SkeletonBone className="h-3 w-1/2" />
        <SkeletonBone className="h-5 w-2/5" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({
  title = true,
  count = 8,
}: {
  title?: boolean
  count?: number
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {title && <SkeletonBone className="mx-auto mb-12 h-10 w-56 max-w-full" />}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className={index >= 4 ? 'hidden lg:block' : undefined}
          >
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
    </section>
  )
}

export function CartItemSkeleton() {
  return (
    <div className="mb-4 bg-white p-3 sm:p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <SkeletonBone className="mt-2 h-4 w-4 shrink-0 rounded" />
        <SkeletonBone className="aspect-square w-full shrink-0 rounded-lg sm:size-40 sm:w-40" />
        <div className="flex-1 space-y-3">
          <SkeletonBone className="h-6 w-3/5" />
          <SkeletonBone className="h-4 w-4/5" />
          <SkeletonBone className="h-5 w-28" />
          <SkeletonBone className="h-4 w-36" />
          <div className="flex items-center gap-4 pt-1">
            <SkeletonBone className="h-10 w-28 rounded-lg" />
            <SkeletonBone className="h-4 w-24" />
          </div>
        </div>
        <SkeletonBone className="hidden h-5 w-5 shrink-0 sm:block" />
      </div>
    </div>
  )
}

export function OrderSummarySkeleton() {
  return (
    <div className="border bg-white p-4 sm:p-6 lg:sticky lg:top-28">
      <SkeletonBone className="mb-4 h-6 w-48" />
      <div className="space-y-3 border-b border-[#E7D6C4]/40 pb-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between gap-4">
            <SkeletonBone className="h-4 w-32" />
            <SkeletonBone className="h-4 w-16" />
          </div>
        ))}
      </div>
      <div className="flex justify-between border-b border-[#E7D6C4]/40 py-4">
        <SkeletonBone className="h-5 w-16" />
        <SkeletonBone className="h-5 w-20" />
      </div>
      <div className="mt-4 space-y-2">
        <SkeletonBone className="h-4 w-36" />
        <div className="flex gap-2">
          <SkeletonBone className="h-11 flex-1" />
          <SkeletonBone className="h-11 w-20" />
        </div>
      </div>
      <SkeletonBone className="mt-6 h-12 w-full rounded-md" />
    </div>
  )
}

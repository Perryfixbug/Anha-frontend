import { CartItemSkeleton, OrderSummarySkeleton, SkeletonBone } from './shared'

export default function CartPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#FCF8F3]">
      <div className="container mx-auto p-4">
        <SkeletonBone className="h-5 w-40" />
      </div>

      <div className="container mx-auto px-4 pb-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            <SkeletonBone className="mb-4 h-9 w-20 font-serif" />
            <div className="flex items-center gap-2 rounded-lg p-4">
              <SkeletonBone className="h-4 w-4 rounded" />
              <SkeletonBone className="h-4 w-36" />
            </div>
            <CartItemSkeleton />
            <CartItemSkeleton />
          </div>

          <OrderSummarySkeleton />
        </div>
      </div>
    </div>
  )
}

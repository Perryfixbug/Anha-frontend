import { ProductGridSkeleton, SkeletonBone } from './shared'

export default function HomePageSkeleton() {
  return (
    <>
      {/* Hero — khớp HeroClient (header/footer do layout) */}
      <section className="relative w-full overflow-hidden bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pb-10 pt-2 md:pb-20">
        <div className="relative z-30 mx-auto flex h-12 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="absolute left-1/2 flex -translate-x-1/2 gap-2 sm:gap-3">
            {[1, 2, 3].map((i) => (
              <SkeletonBone
                key={i}
                className="h-6 w-6 rounded-full sm:h-7 sm:w-7"
              />
            ))}
          </div>
          <div className="absolute right-4 flex gap-2 sm:gap-4">
            <SkeletonBone className="h-10 w-10 rounded-full sm:h-12 sm:w-12" />
            <SkeletonBone className="h-10 w-10 rounded-full sm:h-12 sm:w-12" />
          </div>
        </div>

        <div className="relative mt-3 h-[430px] w-full sm:h-[500px] md:mt-6 md:h-[540px]">
          <div className="absolute left-1/2 top-0 h-full w-[88%] -translate-x-1/2 md:left-0 md:w-[60%] md:translate-x-0">
            <SkeletonBone className="h-full w-full rounded-sm shadow-2xl" />
            <div className="absolute inset-x-4 bottom-4 space-y-2 bg-white/85 p-4 backdrop-blur-sm sm:bottom-6 sm:right-6 sm:left-auto sm:w-[320px] sm:px-6 sm:py-5">
              <SkeletonBone className="h-5 w-2/3" />
              <SkeletonBone className="h-4 w-1/3" />
              <div className="flex items-center justify-between pt-1">
                <SkeletonBone className="h-6 w-24" />
                <SkeletonBone className="h-8 w-8 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FeaturesBar */}
      <section className="w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] py-16">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-10 px-4 sm:px-6 lg:px-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <SkeletonBone className="h-10 w-10 shrink-0 rounded-md" />
              <div className="space-y-2">
                <SkeletonBone className="h-5 w-28" />
                <SkeletonBone className="h-4 w-36" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <ProductGridSkeleton />
    </>
  )
}

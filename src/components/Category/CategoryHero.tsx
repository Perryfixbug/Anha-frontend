import { prettyString } from '@/utils/string'
import Image from 'next/image'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

interface CategoryHeroProps {
  name: string
  bannerImageSrc: string
}

export function CategoryHero({ name, bannerImageSrc }: CategoryHeroProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-[#2D2D2D] rounded-sm overflow-hidden flex flex-col md:flex-row items-stretch min-h-[280px]">
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-bold text-brand-mint mb-4">
            {prettyString(name)}
          </h1>
          <p className="text-gray-300 text-sm md:text-base max-w-xl">
            Transform your living space with our stunning sofa collection.
            Discover comfort, style, and quality craftsmanship. Why wait when
            you can shop now at Anhà!
          </p>
        </div>
        <div className="relative w-full md:w-[45%] min-h-[220px] md:min-h-0">
          <Image
            alt={name}
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 45vw"
            src={optimizeCloudinaryUrl(bannerImageSrc)}
            fill
            priority
          />
        </div>
      </div>
    </section>
  )
}

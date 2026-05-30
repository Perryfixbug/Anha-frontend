import Link from 'next/link'
import Image from 'next/image'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export interface CategoryExploreItem {
  name: string
  image: string
  href: string
  isCurrent?: boolean
}

interface CategoryExploreProps {
  items: CategoryExploreItem[]
}

export function CategoryExplore({ items }: CategoryExploreProps) {
  if (!items.length) return null

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <h2 className="text-2xl sm:text-3xl leading-tight font-semibold font-serif text-brand-dark mb-8 sm:mb-10">
        Explore Other Categories
      </h2>

      <div className="flex flex-wrap gap-6 sm:gap-8 lg:gap-10">
        {items.map((item) => (
          <Link
            key={item.name}
            className="flex flex-col items-center text-center"
            href={item.href}
          >
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48 rounded-full overflow-hidden bg-gray-200">
              <Image
                alt={item.name}
                className="object-cover"
                sizes="(min-width: 1024px) 192px, (min-width: 640px) 176px, 144px"
                src={optimizeCloudinaryUrl(item.image)}
                fill
              />
            </div>
            <span className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-brand-dark capitalize">
              {item.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

import Link from 'next/link'
import Image from 'next/image'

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
      <h2 className="text-2xl font-serif font-bold text-brand-dark mb-6">
        Explore Other Categories
      </h2>

      <div className="flex flex-wrap gap-8">
        {items.map((item) => (
          <Link
            key={item.name}
            className="flex flex-col items-center text-center"
            href={item.href}
          >
            <div className="relative w-32 h-32 rounded-full overflow-hidden bg-gray-200">
              <Image
                alt={item.name}
                className="object-cover"
                sizes="128px"
                src={item.image}
                fill
              />
            </div>
            <span className="mt-3 text-sm text-brand-dark">{item.name}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

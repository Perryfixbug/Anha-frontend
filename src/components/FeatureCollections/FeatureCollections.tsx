import Link from 'next/link'

import { ROUTES } from '@/constants/routes'

type CollectionKey = 'bedroom' | 'livingroom' | 'feature'

const collections: Record<
  CollectionKey,
  { href: string; image: string; title: string }
> = {
  bedroom: {
    href: ROUTES.categoryDetail('bedroom'),
    image:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540786/bedroom_qiowzy.png',
    title: 'BED ROOM',
  },
  livingroom: {
    href: ROUTES.categoryDetail('living-room'),
    image:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540960/5-east-chestnut-hill-living-room-overall-best-philadelphia-decorator-for-the-main-line-glenna-stone-interior-design-640x452_hopiza.jpg',
    title: 'LIVING ROOM',
  },
  feature: {
    href: ROUTES.ROOMS,
    image:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540705/feature_o9rfrk.png',
    title: 'Feature Collections',
  },
}

export default function FeatureCollections() {
  const renderImageContainer = (
    title: string,
    imgSrc: string,
    href: string,
    isLarge = false,
  ) => {
    return (
      <Link
        aria-label={title || 'View room collections'}
        className={`relative w-full overflow-hidden group bg-[#EFE5D7] shadow-lg
          ${isLarge ? 'h-full flex-1 min-h-[420px]' : 'h-[280px]'}
        `}
        href={href}
      >
        <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-all duration-500 z-10" />

        <img
          alt={title || 'Feature collection'}
          className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
          src={imgSrc}
        />

        {!isLarge && title && (
          <div className="absolute bottom-6 left-6 z-20">
            <h3 className="text-white text-2xl font-serif tracking-widest uppercase drop-shadow">
              {title}
            </h3>
          </div>
        )}
      </Link>
    )
  }

  return (
    <section className="w-full bg-[linear-gradient(to_right,#FCF8F3_45%,#FDF4E8_45%)] pb-24 pt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:h-[592px]">
          <div className="md:col-span-1 flex flex-col gap-8">
            {renderImageContainer(
              collections.bedroom.title,
              collections.bedroom.image,
              collections.bedroom.href,
            )}
            {renderImageContainer(
              collections.livingroom.title,
              collections.livingroom.image,
              collections.livingroom.href,
            )}
          </div>

          <div className="md:col-span-2 flex flex-col h-full">
            <div className="mb-8">
              <h2 className="text-3xl md:text-4xl font-serif text-brand-dark leading-none">
                Feature Collections
              </h2>
            </div>

            <div className="flex-1 relative w-full overflow-hidden">
              {renderImageContainer(
                collections.feature.title,
                collections.feature.image,
                collections.feature.href,
                true,
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'

export default function FeatureCollections() {
  const collections = {
    bedroom:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540786/bedroom_qiowzy.png',
    livingroom:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540960/5-east-chestnut-hill-living-room-overall-best-philadelphia-decorator-for-the-main-line-glenna-stone-interior-design-640x452_hopiza.jpg',
    feature:
      'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773540705/feature_o9rfrk.png',
  }

  const renderImageContainer = (
    title: string,
    imgSrc: string,
    isLarge = false,
  ) => (
    <div
      className={`relative w-full overflow-hidden group bg-white shadow-lg
        ${isLarge ? 'h-full flex-1' : 'h-[280px]'} 
      `}
    >
      <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-all duration-500 z-10" />

      {imgSrc ? (
        <Image
          alt={title}
          className="object-cover transition-transform duration-1000 group-hover:scale-105"
          priority={isLarge}
          src={imgSrc}
          fill
        />
      ) : (
        <div className="flex items-center justify-center h-full text-gray-300 text-xs italic">
          {title} placeholder
        </div>
      )}

      {!isLarge && title && (
        <div className="absolute bottom-6 left-6 z-20">
          <h3 className="text-white text-2xl font-serif tracking-widest uppercase">
            {title}
          </h3>
        </div>
      )}
    </div>
  )

  return (
    /* ĐÃ CẬP NHẬT: Đảo ngược màu nền. 
       Bên trái (0% - 45%) là màu nhạt #FCF8F3.
       Bên phải (45% - 100%) là màu kem nhạt #FDF4E8 bao trọn phần bên phải Sofa.
    */
    <section className="w-full bg-[linear-gradient(to_right,#FCF8F3_45%,#FDF4E8_45%)] pb-24 pt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Khóa chiều cao 592px để đỉnh và đáy luôn cân đối */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:h-[592px]">
          {/* CỘT TRÁI: Nằm trên nền màu sáng nhất #FCF8F3 */}
          <div className="md:col-span-1 flex flex-col gap-8">
            {renderImageContainer('BED ROOM', collections.bedroom)}
            {renderImageContainer('LIVING ROOM', collections.livingroom)}
          </div>

          {/* CỘT PHẢI: Sofa nằm đè lên vách ngăn màu, phần bên phải nằm trong vùng màu kem #FDF4E8 */}
          <div className="md:col-span-2 flex flex-col h-full">
            <div className="mb-8">
              <h2 className="text-3xl md:text-4xl font-serif text-brand-dark leading-none">
                Feature Collections
              </h2>
            </div>

            <div className="flex-1 relative w-full overflow-hidden">
              {renderImageContainer('', collections.feature, true)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export default function ShareSetup() {
  return (
    <section className="w-full bg-white py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* TIÊU ĐỀ */}
        <div className="text-center mb-10 md:mb-16">
          <p className="text-[#666666] font-medium text-sm md:text-base mb-2">
            Share your setup with
          </p>
          <h2 className="text-3xl md:text-[40px] font-serif font-bold text-[#333333]">
            #AnhaFurniture
          </h2>
        </div>

        {/* LƯỚI MOSAIC LỘN XỘN (Phá vỡ hàng/cột) */}
        {/* Sử dụng grid 12 cột, auto-rows để định hình chiều cao mỗi ô lưới cơ sở */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 auto-rows-[120px]">
          {/* Ảnh 1: Dọc, nằm góc trái. Chiếm 2 cột, cao 3 ô */}
          <div className="relative col-span-1 md:col-span-2 md:row-span-3">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541122/Setup3_q2dqnw.jpg',
              )}
              fill
            />
          </div>

          {/* Ảnh 2: Ngang to, tâm điểm. Chiếm 5 cột, cao 2 ô */}
          <div className="relative col-span-1 md:col-span-5 md:row-span-2">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541062/warm-cozy-living-room_kgpe7q.jpg',
              )}
              fill
            />
          </div>

          {/* Ảnh 3: Dọc, nằm giữa phải. Chiếm 3 cột, cao 3 ô */}
          <div className="relative col-span-1 md:col-span-3 md:row-span-3">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541109/Setup1_whv2xx.jpg',
              )}
              fill
            />
          </div>

          {/* Ảnh 4: Dọc dài, góc phải. Chiếm 2 cột, cao 4 ô (kéo dài xuống) */}
          <div className="relative col-span-1 md:col-span-2 md:row-span-4">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541122/Setup3_q2dqnw.jpg',
              )}
              fill
            />
          </div>

          {/* Ảnh 5: Vuông nhỏ, nhét dưới ảnh 2. Chiếm 2 cột, cao 2 ô */}
          <div className="relative col-span-1 md:col-span-2 md:row-span-2">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541062/warm-cozy-living-room_kgpe7q.jpg',
              )}
              fill
            />
          </div>

          {/* Ảnh 6: Ngang nhỏ, nhét dưới ảnh 2 cạnh ảnh 5. Chiếm 3 cột, cao 2 ô */}
          <div className="relative col-span-1 md:col-span-3 md:row-span-2">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541109/Setup1_whv2xx.jpg',
              )}
              fill
            />
          </div>

          {/* Ảnh 7: Ngang to nằm dưới ảnh 3. Chiếm 3 cột, cao 2 ô */}
          <div className="relative col-span-1 md:col-span-3 md:row-span-2">
            <Image
              alt="Setup"
              className="object-cover"
              src={optimizeCloudinaryUrl(
                'https://res.cloudinary.com/djzmxvnvw/image/upload/v1773541122/Setup3_q2dqnw.jpg',
              )}
              fill
            />
          </div>
        </div>
      </div>
    </section>
  )
}

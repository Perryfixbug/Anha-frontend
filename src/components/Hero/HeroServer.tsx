import { heroModel } from '@/services/models/heroModel'
import { HeroType } from '@/types'
import HeroClient from './HeroClient'

async function fetchHeroData() {
  try {
    const [carouselResponse, adResponse] = await Promise.all([
      heroModel.getAllNoPaginate({ limit: 10, type: HeroType.CAROUSEL }),
      heroModel.getAllNoPaginate({ limit: 1, type: HeroType.AD }),
    ])

    if (carouselResponse[1] || adResponse[1]) {
      return { carousel: [], adData: null }
    }

    return {
      carousel: carouselResponse[0] || [],
      adData: adResponse[0]?.[0] || null,
    }
  } catch (error) {
    console.error('Error fetching hero data:', error)
    return { carousel: [], adData: null }
  }
}

export default async function HeroSection() {
  const { carousel, adData } = await fetchHeroData()

  if (carousel.length === 0) {
    return (
      <section className="w-full bg-[linear-gradient(to_right,#FDF4E8_68%,#FCF8F3_68%)] pt-2 pb-16 h-[650px]">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-center">
          <div className="w-[60%] h-[540px] bg-gray-200 rounded-sm ml-[20%]" />
        </div>
      </section>
    )
  }

  return <HeroClient adData={adData} carousel={carousel} />
}

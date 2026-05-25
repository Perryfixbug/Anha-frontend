import { ArticleListingPage } from '@/components/ArticleListingPage'
import { ArticleType } from '@/types'

export default function InspirationPage() {
  return (
    <ArticleListingPage
      description="Ý tưởng phối phòng, chọn phong cách và sắp đặt nội thất cho từng không gian sống."
      title="Inspiration"
      type={ArticleType.INSPIRATION}
    />
  )
}

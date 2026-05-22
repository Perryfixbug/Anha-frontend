import { ArticleListingPage } from '@/components/ArticleListingPage'
import { ArticleType } from '@/types'

export default function TipsPage() {
  return (
    <ArticleListingPage
      description="Mẹo chọn kích thước, chất liệu, bảo quản và bố trí nội thất dễ áp dụng tại nhà."
      title="Tips & Tricks"
      type={ArticleType.TIP}
    />
  )
}

import { ArticleDetailPage } from '@/components/ArticleDetailPage'
import { ArticleType } from '@/types'

export default function TipDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  return <ArticleDetailPage slug={params.slug} type={ArticleType.TIP} />
}

'use client'

import Link from 'next/link'
import { FileText } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { Article } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export const formatArticleDate = (value?: string | null) => {
  if (!value) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      className="group block overflow-hidden rounded-md bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      href={ROUTES.articleDetail(article.type, article.slug)}
    >
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-100">
        {article.cover_image ? (
          <img
            alt={article.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            src={optimizeCloudinaryUrl(article.cover_image)}
          />
        ) : (
          <FileText className="h-10 w-10 text-slate-300" />
        )}
      </div>
      <div className="p-5">
        <p className="mb-2 text-xs font-black uppercase tracking-wide text-brand-mint">
          {article.type === 'tip' ? 'Tip & Trick' : 'Inspiration'}
        </p>
        <h3 className="line-clamp-2 min-h-[56px] text-lg font-black leading-snug text-brand-dark">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-3 line-clamp-2 text-sm font-medium leading-6 text-slate-500">
            {article.excerpt}
          </p>
        )}
        <p className="mt-4 text-sm font-semibold text-slate-400">
          {formatArticleDate(article.published_at || article.createdAt)}
        </p>
      </div>
    </Link>
  )
}

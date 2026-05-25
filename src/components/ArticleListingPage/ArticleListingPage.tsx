'use client'

import { useEffect, useState } from 'react'
import { ArticleCard } from '@/components/ArticleCard'
import { articleModel } from '@/services/models/articleModel'
import { Article, ArticleType } from '@/types'

export function ArticleListingPage({
  type,
  title,
  description,
}: {
  type: ArticleType
  title: string
  description: string
}) {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    articleModel
      .getAllNoPaginate({ type, limit: 100 } as any)
      .then(([payload]) => setArticles(payload || []))
      .finally(() => setLoading(false))
  }, [type])

  return (
    <main className="bg-white">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h1 className="font-serif text-4xl text-brand-dark md:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-base font-medium leading-7 text-slate-500">
            {description}
          </p>
        </div>

        {/* 1. KIỂM TRA LOADING */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-md bg-slate-100"
              />
            ))}
          </div>
        )}

        {/* 2. KIỂM TRA CÓ BÀI VIẾT */}
        {!loading && articles.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {/* 3. TRƯỜNG HỢP TRỐNG */}
        {!loading && articles.length === 0 && (
          <div className="rounded-md border border-slate-200 bg-slate-50 px-6 py-16 text-center">
            <h2 className="text-xl font-black text-slate-900">
              Chưa có bài viết
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Nội dung mới sẽ được hiển thị tại đây sau khi xuất bản.
            </p>
          </div>
        )}
      </section>
    </main>
  )
}

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, FileText } from 'lucide-react'
import { ProductListItem } from '@/components/ProductCard'
import { Article, ArticleType } from '@/types'
import { articleModel } from '@/services/models/articleModel'
import { ROUTES } from '@/constants/routes'
import { formatArticleDate } from '@/components/ArticleCard'

const inlineImagePattern = /^\[image:(.+?)(?:\|(.*?))?\]$/
const inlineProductPattern = /^\[product:(.+?)\]$/
const headingPattern = /^\[heading:(.+?)\]$/
const subheadingPattern = /^\[subheading:(.+?)\]$/
const alignPattern = /^\[align:(left|center|right|justify):(.+)\]$/

const getInlineProductIds = (content: string) =>
  new Set(
    content
      .split(/\n{2,}/)
      .map((block) => block.trim().match(inlineProductPattern)?.[1]?.trim())
      .filter((id): id is string => Boolean(id)),
  )

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const renderInlineMarkdown = (value: string) => ({
  __html: escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'),
})

const getAlignClass = (align: string) => {
  if (align === 'center') return 'text-center'
  if (align === 'right') return 'text-right'
  if (align === 'justify') return 'text-justify'

  return ''
}

const getImageAlignClass = (align: string) => {
  if (align === 'center') return 'mx-auto w-[70%]'
  if (align === 'right') return 'ml-auto mr-0 w-[70%]'
  if (align === 'left') return 'ml-0 mr-auto w-[70%]'

  return 'w-full'
}

const renderArticleContent = (article: Article) => {
  const productById = new Map(
    (article.products || []).flatMap((product) => [
      [product.id, product],
      [product.public_id, product],
    ]),
  )

  return article.content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, index) => {
      const alignMatch = block.match(alignPattern)
      const textAlign = alignMatch?.[1] || ''
      const alignClass = getAlignClass(textAlign)
      const contentBlock = alignMatch?.[2]?.trim() || block

      const imageMatch = contentBlock.match(inlineImagePattern)
      if (imageMatch) {
        const imageUrl = imageMatch[1]?.trim()
        const caption = imageMatch[2]?.trim()

        return (
          <figure
            key={`${imageUrl}-${index}`}
            className={`my-8 ${getImageAlignClass(textAlign)}`}
          >
            <img
              alt={caption || 'Article image'}
              className="aspect-[16/9] w-full rounded-md object-cover"
              src={imageUrl}
            />
            {caption && (
              <figcaption className="mt-3 text-center text-sm font-medium text-slate-400">
                {caption}
              </figcaption>
            )}
          </figure>
        )
      }

      const productMatch = contentBlock.match(inlineProductPattern)
      if (productMatch) {
        const productId = productMatch[1]?.trim()
        const product = productById.get(productId)

        if (!product) return null

        return (
          <div key={`${productId}-${index}`} className="my-8">
            <ProductListItem product={product} />
          </div>
        )
      }

      const headingMatch = contentBlock.match(headingPattern)
      if (headingMatch) {
        return (
          <h2
            key={`${block.slice(0, 24)}-${index}`}
            className={`mb-3 mt-7 text-3xl font-black leading-tight text-brand-dark ${alignClass}`}
            dangerouslySetInnerHTML={renderInlineMarkdown(
              headingMatch[1] || '',
            )}
          />
        )
      }

      const subheadingMatch = contentBlock.match(subheadingPattern)
      if (subheadingMatch) {
        return (
          <h3
            key={`${block.slice(0, 24)}-${index}`}
            className={`mb-2 mt-6 text-xl font-black leading-tight text-slate-900 ${alignClass}`}
            dangerouslySetInnerHTML={renderInlineMarkdown(
              subheadingMatch[1] || '',
            )}
          />
        )
      }

      return (
        <p
          key={`${block.slice(0, 24)}-${index}`}
          className={`my-3 ${alignClass}`}
          dangerouslySetInnerHTML={renderInlineMarkdown(contentBlock)}
        />
      )
    })
}

export function ArticleDetailPage({
  slug,
  type,
}: {
  slug: string
  type: ArticleType
}) {
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    articleModel
      .getBySlug(slug)
      .then(([payload]) => {
        if (payload?.type === type) setArticle(payload)
        else setArticle(null)
      })
      .finally(() => setLoading(false))
  }, [slug, type])

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-8 w-32 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 h-12 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 aspect-[16/9] animate-pulse rounded-md bg-slate-100" />
      </main>
    )
  }

  if (!article) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <FileText className="mx-auto mb-5 h-14 w-14 text-slate-200" />
        <h1 className="text-2xl font-black text-slate-900">
          Không tìm thấy bài viết
        </h1>
        <Link
          className="mt-6 inline-flex rounded-md bg-brand-mint px-5 py-3 text-sm font-black text-white"
          href={type === ArticleType.TIP ? ROUTES.TIPS : ROUTES.INSPIRATION}
        >
          Quay lại danh sách
        </Link>
      </main>
    )
  }

  const inlineProductIds = getInlineProductIds(article.content)
  const relatedProducts = (article.products || []).filter(
    (product) =>
      !inlineProductIds.has(product.id) &&
      !inlineProductIds.has(product.public_id),
  )

  return (
    <main className="bg-white">
      <article className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          className="mb-8 inline-flex items-center gap-2 text-sm font-black text-brand-mint"
          href={
            article.type === ArticleType.TIP ? ROUTES.TIPS : ROUTES.INSPIRATION
          }
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại
        </Link>

        <p className="text-xs font-black uppercase tracking-wide text-brand-mint">
          {article.type === ArticleType.TIP ? 'Tip & Trick' : 'Inspiration'}
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-brand-dark md:text-5xl">
          {article.title}
        </h1>
        {article.excerpt && (
          <p className="mt-5 text-lg font-medium leading-8 text-slate-500">
            {article.excerpt}
          </p>
        )}
        <p className="mt-5 text-sm font-semibold text-slate-400">
          {formatArticleDate(article.published_at || article.createdAt)}
        </p>

        {article.cover_image && (
          <div className="mt-8 overflow-hidden rounded-md">
            <img
              alt={article.title}
              className="aspect-[16/9] w-full object-cover"
              src={article.cover_image}
            />
          </div>
        )}

        <div className="mt-8 text-base font-medium leading-7 text-slate-700">
          {renderArticleContent(article)}
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-12 border-t border-slate-200 pt-8">
            <h2 className="text-2xl font-black text-brand-dark">
              Sản phẩm liên quan
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {relatedProducts.map((product) => (
                <ProductListItem key={product.id} product={product} compact />
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  )
}

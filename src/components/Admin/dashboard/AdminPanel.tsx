import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

export const AdminPanel = ({
  actionHref,
  actionLabel,
  children,
  title,
}: {
  actionHref: string
  actionLabel: string
  children: ReactNode
  title: string
}) => (
  <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="text-lg font-black text-slate-950">{title}</h2>
      <Link
        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-black text-brand-mint"
        href={actionHref}
      >
        {actionLabel}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
    {children}
  </section>
)

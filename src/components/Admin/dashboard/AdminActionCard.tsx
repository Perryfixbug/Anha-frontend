import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'

export const AdminActionCard = ({
  href,
  icon: Icon,
  label,
  value,
}: {
  href: string
  icon: LucideIcon
  label: string
  value: number | string
}) => (
  <Link
    className="group rounded-md border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-mint"
    href={href}
  >
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-emerald-50 text-brand-mint">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-black text-slate-950">{label}</p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Cần kiểm tra
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-2xl font-black text-slate-950">{value}</span>
        <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-mint" />
      </div>
    </div>
  </Link>
)

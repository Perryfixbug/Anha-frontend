import type { LucideIcon } from 'lucide-react'

const toneClassMap = {
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-sky-50 text-sky-600',
  mint: 'bg-emerald-50 text-brand-mint',
  rose: 'bg-rose-50 text-rose-600',
}

export const AdminMetricCard = ({
  icon: Icon,
  label,
  tone,
  value,
}: {
  icon: LucideIcon
  label: string
  tone: keyof typeof toneClassMap
  value: number | string
}) => (
  <div className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-xs font-black uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
      </div>
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-md ${toneClassMap[tone]}`}
      >
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </div>
)

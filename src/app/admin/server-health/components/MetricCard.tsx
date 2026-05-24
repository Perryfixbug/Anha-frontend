import type { ReactNode } from 'react'

export const MetricCard = ({
  detail,
  icon,
  label,
  value,
}: {
  detail: string
  icon: ReactNode
  label: string
  value: string
}) => (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-black uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-3 text-2xl font-black text-slate-950">{value}</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">{detail}</p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-mint/10 text-brand-mint">
        {icon}
      </div>
    </div>
  </div>
)

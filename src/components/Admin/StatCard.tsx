'use client'

import { LucideIcon } from 'lucide-react'
import classNames from 'classnames'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  trend?: {
    value: number
    isUp: boolean
  }
  color?: 'mint' | 'blue' | 'purple' | 'orange'
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  color = 'mint',
}: StatCardProps) {
  const colorClasses = {
    mint: 'bg-brand-mint/10 text-brand-mint',
    blue: 'bg-blue-500/10 text-blue-500',
    purple: 'bg-purple-500/10 text-purple-500',
    orange: 'bg-orange-500/10 text-orange-500',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">{value}</h3>

          {description && (
            <p className="mt-1 text-xs text-slate-400">{description}</p>
          )}

          {trend && (
            <div className="mt-3 flex items-center gap-1">
              <span
                className={classNames(
                  'text-xs font-semibold',
                  trend.isUp ? 'text-emerald-500' : 'text-rose-500',
                )}
              >
                {trend.isUp ? '+' : '-'}{trend.value}%
              </span>
              <span className="text-xs text-slate-400 font-medium">vs last month</span>
            </div>
          )}
        </div>

        <div className={classNames('flex h-12 w-12 items-center justify-center rounded-xl', colorClasses[color])}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  )
}

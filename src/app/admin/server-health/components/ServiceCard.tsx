import type { ReactNode } from 'react'

import { MailHealth, ServiceHealth } from '@/services/models/serverHealthModel'
import { StatusPill } from './StatusPill'

export const ServiceCard = ({
  description,
  icon,
  name,
  service,
}: {
  description: string
  icon: ReactNode
  name: string
  service: ServiceHealth | MailHealth
}) => (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-black text-slate-950">{name}</h3>
          <p className="text-sm font-semibold text-slate-500">{description}</p>
        </div>
      </div>
      <StatusPill status={service.status} />
    </div>

    <div className="mt-5 grid gap-3 text-sm font-semibold text-slate-600">
      {'latency_ms' in service && (
        <div className="flex justify-between rounded-md bg-slate-50 px-3 py-2">
          <span>Latency</span>
          <span className="font-black text-slate-950">
            {service.latency_ms ?? 0} ms
          </span>
        </div>
      )}

      {'host' in service && (
        <>
          <div className="flex justify-between rounded-md bg-slate-50 px-3 py-2">
            <span>Host</span>
            <span className="font-black text-slate-950">
              {service.host || 'Chưa cấu hình'}
            </span>
          </div>
          <div className="flex justify-between rounded-md bg-slate-50 px-3 py-2">
            <span>From</span>
            <span className="max-w-64 truncate font-black text-slate-950">
              {service.from || 'Chưa cấu hình'}
            </span>
          </div>
        </>
      )}

      {'message' in service && service.message && (
        <div className="rounded-md bg-slate-50 px-3 py-2">
          Redis response: {service.message}
        </div>
      )}

      {'missing' in service && service.missing.length > 0 && (
        <div className="rounded-md bg-amber-50 px-3 py-2 text-amber-700">
          Thiếu ENV: {service.missing.join(', ')}
        </div>
      )}

      {'error' in service && service.error && (
        <div className="rounded-md bg-rose-50 px-3 py-2 text-rose-700">
          {service.error}
        </div>
      )}
    </div>
  </div>
)

import { HealthStatus } from '@/services/models/serverHealthModel'
import { StatusPill } from './StatusPill'

export const RuntimeDetails = ({
  rows,
  status,
}: {
  rows: string[][]
  status: HealthStatus
}) => (
  <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
      <div>
        <h2 className="text-xl font-black text-slate-950">Runtime details</h2>
        <p className="text-sm font-semibold text-slate-500">
          Thông tin hệ thống hiện tại của Node process.
        </p>
      </div>
      <StatusPill status={status} />
    </div>

    <div className="mt-5 grid gap-3 md:grid-cols-2">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 px-4 py-3 text-sm"
        >
          <span className="font-black uppercase text-slate-400">{label}</span>
          <span className="font-black text-slate-900">{value}</span>
        </div>
      ))}
    </div>
  </section>
)

import { HealthStatus } from '@/services/models/serverHealthModel'

export const statusConfig: Record<
  HealthStatus,
  { className: string; label: string; tone: string }
> = {
  ok: {
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    label: 'Ổn định',
    tone: 'text-emerald-600',
  },
  warning: {
    className: 'bg-amber-50 text-amber-700 ring-amber-100',
    label: 'Cần chú ý',
    tone: 'text-amber-600',
  },
  down: {
    className: 'bg-rose-50 text-rose-700 ring-rose-100',
    label: 'Lỗi',
    tone: 'text-rose-600',
  },
}

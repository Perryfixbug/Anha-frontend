'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Cpu,
  Database,
  HardDrive,
  Mail,
  RefreshCw,
  Server,
  Wifi,
} from 'lucide-react'
import classNames from 'classnames'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import {
  ServerHealth,
  serverHealthModel,
} from '@/services/models/serverHealthModel'
import { MetricCard } from './components/MetricCard'
import { RuntimeDetails } from './components/RuntimeDetails'
import { ServiceCard } from './components/ServiceCard'
import { statusConfig } from './constants'
import {
  formatDateTime,
  formatUptime,
  getMemoryPercent,
  getSystemRows,
} from './utils'

export default function AdminServerHealthPage() {
  const [health, setHealth] = useState<ServerHealth | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const loadHealth = useCallback(async () => {
    setIsLoading(true)
    const [data, error] = await serverHealthModel.getHealth()
    setIsLoading(false)

    if (error || !data) {
      toast.error('Không tải được trạng thái server')
      return
    }

    setHealth(data)
  }, [])

  useEffect(() => {
    loadHealth()
  }, [loadHealth])

  const memoryPercent = useMemo(() => getMemoryPercent(health), [health])
  const systemRows = useMemo(
    () => (health ? getSystemRows(health) : []),
    [health],
  )

  return (
    <div className="space-y-8">
      <AdminPageHeader
        actionIcon={
          <RefreshCw
            className={classNames('h-5 w-5', isLoading && 'animate-spin')}
          />
        }
        actionLabel={isLoading ? 'Đang kiểm tra' : 'Kiểm tra lại'}
        description="Theo dõi trạng thái backend, database, Redis, mail và tài nguyên runtime."
        title="Server health"
        onAction={loadHealth}
      />

      {!health ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-bold text-slate-500">
          {isLoading ? 'Đang kiểm tra server...' : 'Chưa có dữ liệu health.'}
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              detail={`Kiểm tra lúc ${formatDateTime(health.checked_at)}`}
              icon={
                <Activity
                  className={classNames(
                    'h-6 w-6',
                    statusConfig[health.status].tone,
                  )}
                />
              }
              label="Trạng thái tổng"
              value={statusConfig[health.status].label}
            />
            <MetricCard
              detail="Thời gian API đang chạy"
              icon={<Server className="h-6 w-6" />}
              label="Uptime"
              value={formatUptime(health.system.uptime_seconds)}
            />
            <MetricCard
              detail={`${health.system.free_memory_mb} MB còn trống`}
              icon={<HardDrive className="h-6 w-6" />}
              label="Bộ nhớ"
              value={`${memoryPercent}% dùng`}
            />
            <MetricCard
              detail="Load average 1 / 5 / 15 phút"
              icon={<Cpu className="h-6 w-6" />}
              label="CPU"
              value={health.system.load_average.join(' / ')}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <ServiceCard
              description="Ping truy vấn SELECT 1"
              icon={<Database className="h-5 w-5" />}
              name="Database"
              service={health.services.database}
            />
            <ServiceCard
              description="Ping Redis client"
              icon={<Wifi className="h-5 w-5" />}
              name="Redis"
              service={health.services.redis}
            />
            <ServiceCard
              description="Kiểm tra cấu hình SMTP ENV"
              icon={<Mail className="h-5 w-5" />}
              name="Mail"
              service={health.services.mail}
            />
          </div>

          <RuntimeDetails rows={systemRows} status={health.status} />
        </>
      )}
    </div>
  )
}

import { ServerHealth } from '@/services/models/serverHealthModel'

export const formatDateTime = (value?: string) => {
  if (!value) return 'Chưa kiểm tra'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa kiểm tra'

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    year: 'numeric',
  }).format(date)
}

export const formatUptime = (seconds: number) => {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  if (days > 0) return `${days} ngày ${hours} giờ`
  if (hours > 0) return `${hours} giờ ${minutes} phút`
  return `${Math.max(minutes, 1)} phút`
}

export const getMemoryPercent = (health: ServerHealth | null) => {
  if (!health?.system.total_memory_mb) return 0
  const used = health.system.total_memory_mb - health.system.free_memory_mb
  return Math.round((used / health.system.total_memory_mb) * 100)
}

export const getSystemRows = (health: ServerHealth) => [
  ['Môi trường', health.environment],
  ['Nền tảng', `${health.system.platform} / ${health.system.arch}`],
  ['CPU', `${health.system.cpu_count} cores`],
  ['Load average', health.system.load_average.join(' / ')],
  ['RAM còn trống', `${health.system.free_memory_mb} MB`],
  ['RAM tổng', `${health.system.total_memory_mb} MB`],
  ['Process memory', `${health.system.process_memory_mb} MB`],
  ['Heap used', `${health.system.heap_used_mb} MB`],
]

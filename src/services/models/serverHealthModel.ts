import client from '../request/client'

export type HealthStatus = 'ok' | 'warning' | 'down'

export interface ServiceHealth {
  status: HealthStatus
  latency_ms?: number
  message?: string
  error?: string
}

export interface MailHealth {
  status: HealthStatus
  host: string | null
  port: number | null
  secure: boolean
  from: string | null
  missing: string[]
}

export interface ServerHealth {
  checked_at: string
  environment: string
  status: HealthStatus
  system: {
    arch: string
    cpu_count: number
    free_memory_mb: number
    heap_used_mb: number
    load_average: number[]
    platform: string
    process_memory_mb: number
    total_memory_mb: number
    uptime_seconds: number
  }
  services: {
    database: ServiceHealth
    redis: ServiceHealth
    mail: MailHealth
  }
}

export const serverHealthModel = {
  getHealth() {
    return client.get('/server-health') as Promise<
      [ServerHealth | undefined, unknown]
    >
  },
}

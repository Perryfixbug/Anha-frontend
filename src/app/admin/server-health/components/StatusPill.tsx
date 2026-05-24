import classNames from 'classnames'

import { HealthStatus } from '@/services/models/serverHealthModel'
import { statusConfig } from '../constants'

export const StatusPill = ({ status }: { status: HealthStatus }) => (
  <span
    className={classNames(
      'inline-flex items-center rounded-full px-3 py-1 text-xs font-black uppercase ring-1',
      statusConfig[status].className,
    )}
  >
    {statusConfig[status].label}
  </span>
)

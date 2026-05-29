import cx from 'classnames'

import { Spinner } from './Spinner'

/** Inline section spinner — use when no dedicated skeleton component exists. */
export function SectionLoader({ className }: { className?: string }) {
  return (
    <div className={cx('flex justify-center py-12', className)}>
      <Spinner size="md" />
    </div>
  )
}

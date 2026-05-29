import cx from 'classnames'

import { Spinner } from './Spinner'

export function SectionLoader({ className }: { className?: string }) {
  return (
    <div className={cx('flex justify-center py-12', className)}>
      <Spinner size="md" />
    </div>
  )
}

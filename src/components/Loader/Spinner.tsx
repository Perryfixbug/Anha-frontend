import cx from 'classnames'

const sizeClasses = {
  sm: 'h-6 w-6 border-2',
  md: 'h-10 w-10 border-[3px]',
  lg: 'h-12 w-12 border-4',
} as const

export type SpinnerSize = keyof typeof sizeClasses

export function Spinner({
  size = 'md',
  className,
}: {
  size?: SpinnerSize
  className?: string
}) {
  return (
    <div
      aria-label="Đang tải"
      className={cx(
        'animate-spin rounded-full border-brand-mint border-t-transparent',
        sizeClasses[size],
        className,
      )}
      role="status"
    />
  )
}

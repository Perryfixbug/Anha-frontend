import cx from 'classnames'

interface SkeletonProps {
  className?: string
}

export const Skeleton = (props: SkeletonProps) => {
  const { className } = props

  return (
    <div
      className={cx(className, 'animate-pulse rounded-md bg-slate-200/80')}
      aria-hidden
    />
  )
}

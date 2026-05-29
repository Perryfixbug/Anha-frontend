import { Spinner } from './Spinner'

/** Full-page spinner — use when no dedicated skeleton component exists. */
export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center bg-[#FCF8F3]">
      <Spinner size="lg" />
    </div>
  )
}

import { Spinner } from './Spinner'

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center bg-[#FCF8F3]">
      <Spinner size="lg" />
    </div>
  )
}

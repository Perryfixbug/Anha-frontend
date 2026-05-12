import { Skeleton } from './Skeleton'

export default function AdminPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 rounded-md bg-slate-200" />
          <Skeleton className="h-4 w-80 max-w-[90vw] rounded-md bg-slate-200" />
        </div>
        <Skeleton className="h-12 w-52 rounded-lg bg-slate-200" />
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-11 w-full sm:w-80 rounded-md bg-slate-100" />
          <Skeleton className="h-11 w-full sm:w-56 rounded-md bg-slate-100" />
        </div>
      </div>

      <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
        <div className="grid grid-cols-4 gap-4 border-b border-slate-100 px-4 py-3">
          <Skeleton className="h-4 w-24 rounded bg-slate-100" />
          <Skeleton className="h-4 w-20 rounded bg-slate-100" />
          <Skeleton className="h-4 w-24 rounded bg-slate-100" />
          <Skeleton className="h-4 w-16 rounded bg-slate-100 justify-self-end" />
        </div>

        <div className="divide-y divide-slate-100 px-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="grid grid-cols-4 gap-4 py-4 items-center"
            >
              <Skeleton className="h-4 w-11/12 rounded bg-slate-100" />
              <Skeleton className="h-4 w-9/12 rounded bg-slate-100" />
              <Skeleton className="h-4 w-8/12 rounded bg-slate-100" />
              <Skeleton className="h-8 w-24 rounded-md bg-slate-100 justify-self-end" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

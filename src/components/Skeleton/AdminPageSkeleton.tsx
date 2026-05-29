import { Skeleton } from './Skeleton'

function AdminTableRowSkeleton() {
  return (
    <tr>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-40 max-w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <Skeleton className="h-4 w-28" />
      </td>
      <td className="px-6 py-4">
        <Skeleton className="h-4 w-24" />
      </td>
      <td className="px-6 py-4">
        <Skeleton className="h-6 w-16 rounded-full" />
      </td>
      <td className="px-6 py-4 text-right">
        <div className="ml-auto flex justify-end gap-2">
          <Skeleton className="h-9 w-9 rounded-md" />
          <Skeleton className="h-9 w-9 rounded-md" />
        </div>
      </td>
    </tr>
  )
}

export default function AdminPageSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-64 max-w-full rounded-md" />
          <Skeleton className="h-4 w-80 max-w-[90vw] rounded-md" />
        </div>
        <Skeleton className="h-14 w-44 rounded-lg" />
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Skeleton className="h-14 flex-1 rounded-md" />
          <Skeleton className="h-14 w-full rounded-md sm:w-64" />
          <Skeleton className="h-4 w-28 shrink-0 sm:ml-auto" />
        </div>
      </div>

      <div className="min-h-[400px] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {['Sản phẩm', 'Danh mục', 'Giá bán', 'Trạng thái', ''].map(
                (label) => (
                  <th
                    key={label || 'actions'}
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                    scope="col"
                  >
                    {label ? (
                      <Skeleton className="h-3 w-20" />
                    ) : (
                      <span className="sr-only">Actions</span>
                    )}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {Array.from({ length: 8 }).map((_, idx) => (
              <AdminTableRowSkeleton key={idx} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-10 w-10 rounded-md" />
        ))}
      </div>
    </div>
  )
}

export function dateToString(
  input?: Date | string | null,
  withTime = false,
): string {
  if (!input) return 'N/A'

  const date = new Date(input)
  if (Number.isNaN(date.getTime())) return 'N/A'

  return withTime
    ? date.toLocaleString('vi-VN')
    : date.toLocaleDateString('vi-VN')
}

export function dateToString(input: any, withTime = false): string {
  if (!input) return 'N/A'

  const date = new Date(input)

  return withTime
    ? date.toLocaleString('vi-VN')
    : date.toLocaleDateString('vi-VN')
}

/** Dùng chung cho các form admin: giá, %, số lượng, ... */

const isApiDecimalString = (value: string) =>
  /^\d+\.\d{1,2}$/.test(value.trim())

/** Chuẩn hóa giá VNĐ từ API (37819.00) hoặc chuỗi đã format (37.819) */
export const parseNumberInput = (value: string | number) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.round(value) : 0
  }

  const str = String(value).trim()
  if (!str) return 0

  if (isApiDecimalString(str)) {
    const parsed = Number.parseFloat(str)
    return Number.isFinite(parsed) ? Math.round(parsed) : 0
  }

  const digits = str.replace(/\D/g, '')
  const parsed = Number(digits)
  return Number.isFinite(parsed) ? parsed : 0
}

export const formatNumberInput = (value: number | string | undefined) => {
  if (value === undefined || value === null || value === '') return ''

  const amount = parseNumberInput(value)
  if (!amount) return ''

  return amount.toLocaleString('vi-VN')
}
/** Chỉ lấy chữ số (không âm), tự giới hạn max */
export const parseBoundedNumberInput = (value: string, max: number) => {
  const parsed = parseNumberInput(value)
  return Math.min(parsed, max)
}

/** Cho số thập phân, không cho âm, tự giới hạn max */
export const parseDecimalInput = (value: string, max: number) => {
  const cleaned = value.replace(/[^\d.]/g, '')
  const dotIndex = cleaned.indexOf('.')
  const normalized =
    dotIndex === -1
      ? cleaned
      : `${cleaned.slice(0, dotIndex + 1)}${cleaned
          .slice(dotIndex + 1)
          .replace(/\./g, '')}`
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed)) return 0
  return Math.min(Math.max(0, parsed), max)
}

/** Giới hạn % giảm giá: 0–99 (< 100) */
export const parsePercentInput = (value: string) =>
  parseBoundedNumberInput(value, 99)

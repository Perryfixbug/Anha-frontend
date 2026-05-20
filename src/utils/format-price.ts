export function formatPrice(price: number, locale = 'vi-VN', currency = 'VND') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(price)
}

export function formatMoney(
  value: string | number | undefined,
  currency = 'VND',
) {
  if (value === null || value === undefined || value === '') return ''

  const number = Number(value)
  if (Number.isNaN(number)) return ''

  const config: Record<string, { locale: string }> = {
    VND: { locale: 'vi-VN' },
    USD: { locale: 'en-US' },
    EUR: { locale: 'de-DE' },
  }

  const locale = config[currency]?.locale || 'en-US'

  return number.toLocaleString(locale)
}

export function parseMoney(value: string | number | undefined) {
  if (!value) return 0

  return Number(String(value).replace(/[^\d-]/g, ''))
}

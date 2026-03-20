export function formatPrice(price: number, locale = 'vi-VN', currency = 'VND') {
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
    }).format(price);
}

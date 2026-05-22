export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  ROOMS: '/roomsets',
  CATEGORIES: '/categories',
  HEROES: '/heroes',
  INSPIRATION: '/inspiration',
  TIPS: '/tips',
  CONTACT: '/contact',
  LOGIN: '/login',
  register(email?: string) {
    return `/register${email ? `?email=${encodeURIComponent(email)}` : ''}`
  },
  DASHBOARD: '/',
  FORMS: '/forms',
  DATA_FETCHING: '/data-fetching',
  ADMIN_LOGIN: '/login',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_SHIPPING: '/admin/shipping',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_USERS: '/admin/users',
  ADMIN_ROOMS: '/admin/roomsets',
  ADMIN_BANNERS: '/admin/banners',
  ADMIN_ARTICLES: '/admin/articles',
  CART: '/cart',
  CHECKOUT: '/checkout',
  MY_ORDERS: '/account?tab=orders',
  SETTINGS: '/settings',
  ACCOUNT: '/account',
  ACCOUNT_ADDRESS: '/account/address',

  productDetail(publicId: string | null | undefined) {
    return `/products/${encodeURIComponent(String(publicId || ''))}`
  },
  categoryDetail(categoryName: string | null | undefined) {
    return `/categories/${encodeURIComponent(String(categoryName || ''))}`
  },
  roomType(type: string | null | undefined) {
    const normalized = String(type || '').trim()
    return normalized
      ? `/roomsets?type=${encodeURIComponent(normalized)}`
      : '/roomsets'
  },
  roomDetail(publicId: string | null | undefined) {
    return `/roomsets/${encodeURIComponent(String(publicId || ''))}`
  },
  articleDetail(
    type: string | null | undefined,
    slug: string | null | undefined,
  ) {
    const prefix = type === 'tip' ? '/tips' : '/inspiration'
    return `${prefix}/${encodeURIComponent(String(slug || ''))}`
  },

  NOT_FOUND: '/404',
}

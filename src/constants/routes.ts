export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  ROOMS: '/rooms',
  CATEGORIES: '/categories',
  HEROES: '/heroes',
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
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_BANNERS: '/admin/banners',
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
      ? `/rooms?type=${encodeURIComponent(normalized)}`
      : '/rooms'
  },
  roomDetail(publicId: string | null | undefined) {
    return `/rooms/${encodeURIComponent(String(publicId || ''))}`
  },
}

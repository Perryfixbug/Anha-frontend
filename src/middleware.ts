import { NextRequest, NextResponse } from 'next/server'
import { decodeJwt } from 'jose'
import { ROUTES } from '@/constants/routes'

const ADMIN_ROLES = new Set(['admin', 'manager'])

type JwtPayload = {
  role?: string
  exp?: number
}

const decodeJwtPayload = (token: string): JwtPayload | null => {
  try {
    return decodeJwt(token) as JwtPayload
  } catch {
    return null
  }
}

const isTokenExpired = (payload: JwtPayload | null): boolean => {
  if (!payload || typeof payload.exp !== 'number') return true
  return payload.exp * 1000 < Date.now()
}

const AUTH_PAGES = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
])

const isAuthenticated = (accessToken: string | undefined): boolean => {
  if (!accessToken) return false
  const payload = decodeJwtPayload(accessToken)
  return !isTokenExpired(payload)
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get('access_token')?.value

  const isAuthPage = [...AUTH_PAGES].some((route) => pathname.startsWith(route))

  if (isAuthPage) {
    if (isAuthenticated(accessToken)) {
      return NextResponse.redirect(new URL(ROUTES.HOME, request.url))
    }
    return NextResponse.next()
  }

  if (!pathname.startsWith('/admin')) {
    return NextResponse.next()
  }

  if (!accessToken) {
    return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url))
  }

  const payload = decodeJwtPayload(accessToken)
  const role = String(payload?.role || '').toLowerCase()

  if (isTokenExpired(payload) || !ADMIN_ROLES.has(role)) {
    return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
  ],
}

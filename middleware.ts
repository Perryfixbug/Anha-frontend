import { NextRequest, NextResponse } from 'next/server'

const LOGIN_PATH = '/login'
const DASHBOARD_PATH = '/'
const ADMIN_ROLES = new Set(['admin', 'manager'])

type JwtPayload = {
  role?: string
}

const decodeJwtPayload = (token: string): JwtPayload | null => {
  try {
    const payloadSegment = token.split('.')[1]
    if (!payloadSegment) return null

    const normalized = payloadSegment.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      '=',
    )
    const decoded = atob(padded)

    return JSON.parse(decoded) as JwtPayload
  } catch {
    return null
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (!pathname.startsWith('/admin')) {
    return NextResponse.next()
  }

  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    const loginUrl = new URL(LOGIN_PATH, request.url)
    return NextResponse.redirect(loginUrl)
  }

  const payload = decodeJwtPayload(accessToken)
  const role = String(payload?.role || '').toLowerCase()

  if (!ADMIN_ROLES.has(role)) {
    const homeUrl = new URL(DASHBOARD_PATH, request.url)
    return NextResponse.redirect(homeUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}

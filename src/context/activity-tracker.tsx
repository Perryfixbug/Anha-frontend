'use client'

import { ReactNode, useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initActivityTracker, trackActivityEvent } from '@/libs/activity-tracker'
import { useAuthContext } from '@/context/auth'
import { ActivityAction } from '@/constants/activity'

export default function ActivityTrackerProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user } = useAuthContext()

  useEffect(() => {
    initActivityTracker()
  }, [])

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) {
      return
    }

    const currentUrl = typeof window !== 'undefined' ? window.location.href : undefined
    const referrer = typeof document !== 'undefined' ? document.referrer : undefined
    const paymentOrderId =
      searchParams?.get('public_order_id') || searchParams?.get('orderId')

    const productMatch = pathname.match(/\/products?\/([^/]+)/)
    if (productMatch) {
      const productId = productMatch[1] || undefined
      trackActivityEvent(
        {
          action: ActivityAction.VIEW_PRODUCT,
          resource_type: 'product',
          resource_id: productId,
          page_url: currentUrl,
          referrer_url: referrer,
        },
        user?.id ?? null,
      )
      return
    }

    if (pathname.includes('/payment/success')) {
      trackActivityEvent(
        {
          action: ActivityAction.COMPLETE_PAYMENT,
          resource_type: 'order',
          resource_id: paymentOrderId || undefined,
          page_url: currentUrl,
          referrer_url: referrer,
          metadata: paymentOrderId
            ? { public_order_id: paymentOrderId }
            : undefined,
        },
        user?.id ?? null,
      )
      return
    }

    const searchQuery = searchParams?.get('q') || searchParams?.get('query')
    if (pathname.includes('/search') || searchQuery) {
      trackActivityEvent(
        {
          action: ActivityAction.SEARCH_PRODUCT,
          page_url: currentUrl,
          referrer_url: referrer,
          metadata: searchQuery ? { query: searchQuery } : undefined,
        },
        user?.id ?? null,
      )
      return
    }

    if (pathname.includes('/checkout') || pathname.includes('/payment')) {
      trackActivityEvent(
        {
          action: ActivityAction.START_CHECKOUT,
          page_url: currentUrl,
          referrer_url: referrer,
        },
        user?.id ?? null,
      )
    }
  }, [pathname, searchParams, user?.id])

  return <>{children}</>
}

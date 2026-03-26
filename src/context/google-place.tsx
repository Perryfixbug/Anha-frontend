'use client'

import { LoadScript } from '@react-google-maps/api'
import { ReactNode } from 'react'

export function GooglePlaceProvider({ children }: { children: ReactNode }) {
  return (
    <LoadScript
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_PLACE_API!}
      libraries={['places']}
    >
      {children}
    </LoadScript>
  )
}

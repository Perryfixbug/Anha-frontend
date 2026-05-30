import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

import ContextWrapper from '@/context/wrapper'
import { AiAdvisorChat } from '@/components/AiAdvisorChat'
import { Toaster } from 'react-hot-toast'

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
})
const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-playfair',
})

export const metadata: Metadata = {
  title: 'Anhà | Minimalist Furniture',
  description:
    'Trải nghiệm không gian sống tối giản và chữa lành cùng nội thất Anhà.',
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon-32x32.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body
        className={`${inter.variable} ${playfair.variable} font-sans bg-[#FCF8F3] min-h-screen flex flex-col antialiased`}
      >
        <Suspense fallback={null}>
          <ContextWrapper>
            <Toaster
              containerStyle={{ top: 18, zIndex: 999999 }}
              position="top-center"
              reverseOrder={false}
            />
            {children}
            <AiAdvisorChat />
          </ContextWrapper>
        </Suspense>
      </body>
    </html>
  )
}

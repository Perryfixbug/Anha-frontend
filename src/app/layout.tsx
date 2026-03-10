import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

import Header from '@/components/Layout/Header'
import Footer from '@/components/Layout/Footer'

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
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      {/* TRẢ LẠI NỀN BÌNH THƯỜNG CHO TOÀN TRANG: bg-[#FCF8F3] */}
      <body
        className={`${inter.variable} ${playfair.variable} font-sans bg-[#FCF8F3] min-h-screen flex flex-col antialiased`}
      >
        <Header />
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

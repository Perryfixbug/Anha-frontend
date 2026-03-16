import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

import Header from '@/components/Layout/Header'
import Footer from '@/components/Layout/Footer'

// LƯU Ý QUAN TRỌNG: Kiểm tra xem file auth.tsx của bạn export Provider tên là gì nhé.
// Đa số sẽ là AuthProvider hoặc AuthContextProvider. Nếu khác thì bạn sửa tên ở đây nha.
import { AuthContextProvider } from '@/context/auth'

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
        {/* Bọc AuthProvider ở đây để toàn bộ app nhận được trạng thái đăng nhập */}
        <AuthContextProvider>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </AuthContextProvider>
      </body>
    </html>
  )
}

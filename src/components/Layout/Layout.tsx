import { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-brand-beige">
      <Header />
      {/* Phần main sẽ tự động đẩy Footer xuống cuối trang nếu nội dung ngắn */}
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  )
}

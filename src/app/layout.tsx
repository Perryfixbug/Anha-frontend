import type { Metadata } from 'next'
import { Header } from '@/components/Layout/Header'
import { Footer } from '@/components/Layout/Footer'
import './globals.css'

export const metadata: Metadata = {
  title: 'Furniture Co - Premium Furniture for Modern Living',
  description:
    'Discover beautifully crafted furniture for your home. Shop sofas, chairs, tables, and more.',
  keywords: [
    'furniture',
    'sofas',
    'chairs',
    'tables',
    'home decor',
    'modern furniture',
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-white">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

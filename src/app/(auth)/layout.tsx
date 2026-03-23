import { AuthHeader } from '@/components/Layout'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />
      <main className="flex-1 flex">
        {children}
      </main>
    </div>
  )
}

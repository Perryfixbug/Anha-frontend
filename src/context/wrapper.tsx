import { AuthContextProvider } from './auth'
import { CartContextProvider } from './cart'
import { AddressProvider } from './address-panel'

export default function ContextWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthContextProvider>
      <AddressProvider>
        <CartContextProvider>{children}</CartContextProvider>
      </AddressProvider>
    </AuthContextProvider>
  )
}

import { AuthContextProvider } from './auth'
import { CartContextProvider } from './cart'
import { GooglePlaceProvider } from './google-place'

export default function ContextWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <GooglePlaceProvider>
      <AuthContextProvider>
        <CartContextProvider>{children}</CartContextProvider>
      </AuthContextProvider>
    </GooglePlaceProvider>
  )
}

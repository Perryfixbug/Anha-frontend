import { AuthContextProvider } from './auth'
import { CartContextProvider } from './cart'
import { AddressProvider } from './address-panel'
import ActivityTrackerProvider from './activity-tracker'

export default function ContextWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthContextProvider>
      <ActivityTrackerProvider>
        <AddressProvider>
          <CartContextProvider>{children}</CartContextProvider>
        </AddressProvider>
      </ActivityTrackerProvider>
    </AuthContextProvider>
  )
}

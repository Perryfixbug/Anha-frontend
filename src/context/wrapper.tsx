import { AuthContextProvider } from "./auth";
import { CartContextProvider } from "./cart";

export default function ContextWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AuthContextProvider>
      <CartContextProvider>
        {children}
      </CartContextProvider>
    </AuthContextProvider>
  )
}
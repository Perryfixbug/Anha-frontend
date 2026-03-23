import CartPageContent from "@/components/cart/CartPageContent";
import { AddressProvider } from "@/context/address-panel";

export default function CartPage() {
  return (
    <AddressProvider>
      <CartPageContent />
    </AddressProvider>
  )
}
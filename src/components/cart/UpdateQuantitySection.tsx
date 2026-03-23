import { useCart } from "@/context/cart"
import { Text } from "@/components/Text"

export interface Props {
  publicItemId: string
  quantity: number
}

export default function UpdateQuantitySection({publicItemId, quantity}: Props) {
  const { updateCart } = useCart()
  const handleQuantityChange = (publicId: string, quantity: number)=>{
    updateCart(publicId, quantity)
  }

  return(
    <div className="flex items-center border border-gray-200 rounded-md">
      <button
        className="px-2 py-1 text-gray-600 hover:bg-gray-100"
        disabled={quantity <= 1}
        onClick={() => handleQuantityChange(publicItemId, quantity - 1)}
      >
        -
      </button>
      <Text className="px-3 py-1 text-sm font-medium text-center w-8">
        {quantity}
      </Text>
      <button
        className="px-2 py-1 text-gray-600 hover:bg-gray-100"
        onClick={() => handleQuantityChange(publicItemId, quantity + 1)}
      >
        +
      </button>
    </div>
  )
}

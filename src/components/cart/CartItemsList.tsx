'use client'

import { useState } from 'react'
import { CartItem } from '@/types'
import { Text } from '@/components/Text'
import { Button } from '@/components/Button'
import { useCart } from '@/context/cart'
import { BrushCleaning } from 'lucide-react'
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog'
import { CartItemCard } from './CartItemCard'

interface CartItemsListProps {
  items: CartItem[]
  selectedItems: Set<string>
  onSelectItem: (id: string, selected: boolean) => void
  onSelectAll: (selected: boolean) => void
  onSaveForLater?: (id: string) => void
}

export const CartItemsList = ({
  items,
  selectedItems,
  onSelectItem,
  onSelectAll,
  onSaveForLater,
}: CartItemsListProps) => {
  const { removeManyFromCart } = useCart()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  if (items.length === 0) {
    return (
      <div className="col-span-2 text-center py-12">
        <Text className="text-gray-600 mb-4">Your cart is empty</Text>
        <Button appearance="secondary">Continue Shopping</Button>
      </div>
    )
  }

  const handleDeleteMany = async () => {
    setIsLoading(true)
    try {
      const ids = Array.from(selectedItems)
      removeManyFromCart(ids)
      setIsConfirmOpen(false)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="text-3xl font-bold font-serif">Cart</div>
      {/* Select All */}
      <div className="flex items-center gap-2 p-4 rounded-lg">
        <input
          checked={items.length > 0 && selectedItems.size === items.length}
          className="w-4 h-4 rounded"
          id="select-all"
          type="checkbox"
          onChange={(e) => onSelectAll(e.target.checked)}
        />
        <label
          className="text-sm font-medium text-gray-700"
          htmlFor="select-all"
        >
          Select All ({items.length})
        </label>
        {selectedItems.size > 0 && (
          <button className="ml-auto" onClick={() => setIsConfirmOpen(true)}>
            <BrushCleaning
              className="cursor-pointer text-gray-500 hover:text-red-500"
              size={20}
            />
          </button>
        )}
      </div>

      {/* Cart Items */}
      <div>
        {items.map((item) => (
          <CartItemCard
            key={item.id}
            isSelected={selectedItems.has(item.id)}
            item={item}
            onSaveForLater={onSaveForLater}
            onSelect={onSelectItem}
          />
        ))}
      </div>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        cancelText="Cancel"
        confirmText="Delete"
        isLoading={isLoading}
        isOpen={isConfirmOpen}
        message={`Are you sure you want to delete ${
          selectedItems.size
        } selected item${selectedItems.size > 1 ? 's' : ''} from your cart?`}
        title="Delete Selected Items"
        isDangerous
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteMany}
      />
    </div>
  )
}

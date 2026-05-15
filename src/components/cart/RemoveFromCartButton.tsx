'use client'

import { useState } from 'react'
import { useCart } from '@/context/cart'
import { Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog'

interface RemoveFromCartButtonProps {
  publicItemId: string
  productName?: string
}

export function RemoveFromCartButton({
  publicItemId,
  productName = 'this item',
}: RemoveFromCartButtonProps) {
  const { removeFromCart } = useCart()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleConfirmDelete = async () => {
    setIsLoading(true)
    try {
      removeFromCart(publicItemId)
      setIsConfirmOpen(false)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <button
        className="text-gray-500 hover:text-red-500 ml-auto"
        title="Remove from cart"
        onClick={() => setIsConfirmOpen(true)}
      >
        <Trash2 className="w-5 h-5" />
      </button>

      <ConfirmDialog
        cancelText="Cancel"
        confirmText="Remove"
        isLoading={isLoading}
        isOpen={isConfirmOpen}
        message={`Are you sure you want to remove "${productName}" from your cart?`}
        title="Remove from Cart"
        isDangerous
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

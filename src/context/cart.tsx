/* eslint-disable react-hooks/exhaustive-deps */

'use client'

import { cartModel } from '@/services/models/cartModel'
import { CartItem, CartItemType } from '@/types'
import {
  useContext,
  createContext,
  useState,
  useMemo,
  ReactNode,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback'
import { usePathname } from 'next/navigation'
import { useAuthContext } from './auth'

export interface CartContextType {
  cartItems: CartItem[]
  addToCart: (
    itemId: string,
    quantity: number,
    type?: CartItemType,
  ) => Promise<void>
  updateCart: (publicItemId: string, quantity: number) => Promise<void>
  removeFromCart: (publicItemId: string) => Promise<void>
  removeManyFromCart: (ids: string[]) => Promise<void>
  clearCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const CartContextProvider = ({ children }: { children: ReactNode }) => {
  const { isLogin, user } = useAuthContext()
  const pathname = usePathname()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const pendingUpdates = useRef<Record<string, number>>({})
  const isAdminRoute = pathname?.startsWith('/admin')

  useEffect(() => {
    const fetchCart = async () => {
      if (isAdminRoute) {
        setCartItems([])
        return
      }

      if (!isLogin) {
        setCartItems([])
        return
      }
      const [cart, error] = await cartModel.getCart()
      if (error || !cart) {
        setCartItems([])
        return
      }
      setCartItems(cart.items || [])
    }

    fetchCart()
  }, [isLogin, user?.id, isAdminRoute])

  const syncServer = useCallback(async () => {
    const updates = { ...pendingUpdates.current }
    pendingUpdates.current = {}

    const entries = Object.entries(updates)

    await Promise.all(
      entries.map(([publicItemId, quantity]) =>
        cartModel.updateItem(publicItemId, quantity),
      ),
    )
  }, [])

  const debounceSync = useDebouncedCallback(syncServer, 500)

  const addToCart = useCallback(
    async (
      itemId: string,
      quantity: number,
      type: CartItemType = CartItemType.PRODUCT,
    ) => {
      const [cartItem, error] = await cartModel.addItem({
        quantity,
        ...(type === CartItemType.ROOMSET
          ? { roomsetId: itemId }
          : { productId: itemId }),
      })

      if (error) {
        return
      }
      const existingItem = cartItems.find((item) => item.id === cartItem.id)
      if (existingItem) {
        setCartItems((prev) =>
          prev.map((item) => (item.id === cartItem.id ? cartItem : item)),
        )
      } else {
        setCartItems((prev) => [...prev, cartItem])
      }
    },
    [isLogin, user?.id],
  )

  const updateCart = useCallback(
    async (publicItemId: string, quantity: number) => {
      setCartItems((prev) =>
        prev.map((item) =>
          item.public_id === publicItemId ? { ...item, quantity } : item,
        ),
      )

      pendingUpdates.current[publicItemId] = quantity

      debounceSync()
    },
    [isLogin, user?.id],
  )

  const removeFromCart = useCallback(
    async (publicItemId: string) => {
      const [, error] = await cartModel.deleteItem(publicItemId)

      if (error) {
        return
      }

      setCartItems((prev) =>
        prev.filter((item) => item.public_id !== publicItemId),
      )
    },
    [isLogin, user?.id],
  )

  const removeManyFromCart = useCallback(async (ids: string[]) => {
    const [, error] = await cartModel.deleteMany(ids)

    if (error) return

    setCartItems((prev) => prev.filter((item) => !ids.includes(item.id)))
  }, [])

  const clearCart = useCallback(async () => {
    const [, error] = await cartModel.clearCart()
    if (error) {
      return
    }
    setCartItems([])
  }, [isLogin, user?.id])

  const contextValue: CartContextType = useMemo(
    () => ({
      cartItems,
      addToCart,
      updateCart,
      removeFromCart,
      removeManyFromCart,
      clearCart,
    }),
    [cartItems, addToCart, updateCart, removeFromCart, clearCart],
  )

  return (
    <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartContextProvider')
  }
  return context
}

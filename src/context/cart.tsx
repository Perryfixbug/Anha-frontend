/* eslint-disable react-hooks/exhaustive-deps */

'use client'

import { cartModel } from '@/services/models/cartModel'
import { CartItem, Product } from '@/types'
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
import {
  getGuestCart,
  mergeGuestCartToServer,
  clearGuestCart,
  saveGuestCart,
} from '@/libs/helpers/cartStorage'
import toast from 'react-hot-toast'
import { useAuthContext } from './auth'

export interface CartContextType {
  cartItems: CartItem[]
  addToCart: (product: Product, quantity: number) => Promise<void>
  updateCart: (publicItemId: string, quantity: number) => Promise<void>
  removeFromCart: (publicItemId: string) => Promise<void>
  removeManyFromCart: (ids: string[]) => Promise<void>
  clearCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const CartContextProvider = ({ children }: { children: ReactNode }) => {
  const { isLogin, user } = useAuthContext()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const pendingUpdates = useRef<Record<string, number>>({})

  useEffect(() => {
    const fetchCart = async () => {
      // GUEST
      if (!isLogin) {
        setCartItems(getGuestCart() as any)
        return
      }

      // USER
      await mergeGuestCartToServer()
      const [cart, error] = await cartModel.getCart()

      if (error) {
        setCartItems([])
        return
      }
      setCartItems(cart.items || [])
    }

    fetchCart()
  }, [isLogin, user?.id])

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
    async (product: Product, quantity: number) => {
      // GUEST
      if (!isLogin) {
        const cart = getGuestCart()

        const existed = cart.find((i) => i.product.id === product.id)

        if (existed) existed.quantity += quantity
        else cart.push({ product, quantity })

        saveGuestCart(cart)
        setCartItems(cart as any)
        return
      }

      // USER
      const [cartItem, error] = await cartModel.addItem({
        productId: product.id,
        quantity,
      })

      if (error) {
        return
      }

      toast.success('Added to cart')
      setCartItems((prev) => {
        const exist = prev.find((i) => i.id === cartItem.id)
        if (exist) return prev.map((i) => (i.id === cartItem.id ? cartItem : i))

        return [...prev, cartItem]
      })
    },
    [isLogin],
  )

  const updateCart = useCallback(
    async (id: string, quantity: number) => {
      // GUEST
      if (!isLogin) {
        const cart = getGuestCart()

        const item = cart.find((i) => i.product.id === id)

        if (item) item.quantity = quantity

        saveGuestCart(cart)
        setCartItems(cart as any)
        return
      }

      // USER
      setCartItems((prev) =>
        prev.map((item) =>
          item.public_id === id ? { ...item, quantity } : item,
        ),
      )

      pendingUpdates.current[id] = quantity
      debounceSync()
    },
    [isLogin],
  )

  const removeFromCart = useCallback(
    async (id: string) => {
      // GUEST
      if (!isLogin) {
        const cart = getGuestCart().filter((item) => item.product.id !== id)

        saveGuestCart(cart)
        setCartItems(cart as any)
        return
      }

      // USER
      const [, error] = await cartModel.deleteItem(id)
      if (error) return

      setCartItems((prev) => prev.filter((item) => item.public_id !== id))
    },
    [isLogin],
  )

  const removeManyFromCart = useCallback(
    async (ids: string[]) => {
      // GUEST
      if (!isLogin) {
        const cart = getGuestCart().filter(
          (item) => !ids.includes(item.product.id),
        )

        saveGuestCart(cart)
        setCartItems(cart as any)
        return
      }

      // USER
      await cartModel.deleteMany(ids)

      setCartItems((prev) => prev.filter((item) => !ids.includes(item.id)))
    },
    [isLogin],
  )

  const clearCart = useCallback(async () => {
    // GUEST
    if (!isLogin) {
      clearGuestCart()
      setCartItems([])
      return
    }

    // USER
    const [, error] = await cartModel.clearCart()

    if (error) return

    setCartItems([])
  }, [isLogin])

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

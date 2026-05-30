/* eslint-disable react-hooks/exhaustive-deps */

'use client'

import {
  useCallback,
  useContext,
  createContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react'
import { ActivityAction } from '@/constants/activity'
import { trackActivityEvent } from '@/libs/activity-tracker'
import { usePathname } from 'next/navigation'
import toast from 'react-hot-toast'

import { useDebouncedCallback } from '@/hooks/useDebouncedCallback'
import {
  clearGuestCart,
  getGuestCart,
  mergeGuestCartToServer,
  saveGuestCart,
} from '@/libs/helpers/cartStorage'
import { cartModel } from '@/services/models/cartModel'
import { CartItem, CartItemType, Product, RoomSet } from '@/types'
import { useAuthContext } from './auth'

export interface CartContextType {
  cartItems: CartItem[]
  addToCart: (
    item: Product | RoomSet,
    quantity: number,
    type: CartItemType,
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
        setCartItems(getGuestCart() as CartItem[])
        return
      }

      await mergeGuestCartToServer()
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

    await Promise.all(
      Object.entries(updates).map(([id, quantity]) =>
        cartModel.updateItem(id, quantity),
      ),
    )
  }, [])

  const debounceSync = useDebouncedCallback(syncServer, 500)

  const addToCart = useCallback(
    async (item: Product | RoomSet, quantity: number, type: CartItemType) => {
      const isProduct = type === CartItemType.PRODUCT
      const itemId = item.id

      if (!isLogin) {
        const cart = getGuestCart()
        const existed = cart.find(
          (cartItem) =>
            (isProduct && cartItem.product?.id === itemId) ||
            (!isProduct && cartItem.roomset?.id === itemId),
        )

        if (existed) {
          existed.quantity += quantity
        } else {
          cart.push({
            id: itemId,
            ...(isProduct ? { product: item } : { roomset: item }),
            quantity,
            type,
          } as CartItem)
        }

        saveGuestCart(cart)
        setCartItems(cart as CartItem[])
        toast.success('Đã thêm vào giỏ hàng')
        return
      }

      const [cartItem, error] = await cartModel.addItem({
        productId: isProduct ? itemId : undefined,
        roomsetId: isProduct ? undefined : itemId,
        quantity,
      })

      if (error || !cartItem) {
        toast.error('Không thể thêm vào giỏ hàng')
        return
      }

      toast.success('Đã thêm vào giỏ hàng')
      setCartItems((prev) => {
        const exists = prev.some((current) => current.id === cartItem.id)
        return exists
          ? prev.map((current) =>
              current.id === cartItem.id ? cartItem : current,
            )
          : [...prev, cartItem]
      })

      trackActivityEvent(
        {
          action: ActivityAction.ADD_TO_CART,
          resource_type: type === CartItemType.PRODUCT ? 'product' : 'roomset',
          resource_id: item.id,
          metadata: { quantity },
          page_url: typeof window !== 'undefined' ? window.location.href : undefined,
          referrer_url: typeof document !== 'undefined' ? document.referrer : undefined,
        },
        user?.id ?? null,
      )
    },
    [isLogin, user?.id],
  )

  const updateCart = useCallback(
    async (id: string, quantity: number) => {
      if (!isLogin) {
        const cart = getGuestCart()
        const item = cart.find(
          (cartItem) =>
            cartItem.id === id ||
            cartItem.product?.id === id ||
            cartItem.roomset?.id === id,
        )

        if (item) item.quantity = quantity
        saveGuestCart(cart)
        setCartItems(cart as CartItem[])
        return
      }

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
      if (!isLogin) {
        const cart = getGuestCart().filter(
          (item) =>
            item.id !== id &&
            item.product?.id !== id &&
            item.roomset?.id !== id,
        )
        saveGuestCart(cart)
        setCartItems(cart as CartItem[])
        return
      }

      const [, error] = await cartModel.deleteItem(id)
      if (error) return

      setCartItems((prev) => prev.filter((item) => item.public_id !== id))
      trackActivityEvent(
        {
          action: ActivityAction.REMOVE_FROM_CART,
          resource_type: 'cart_item',
          resource_id: id,
          page_url: typeof window !== 'undefined' ? window.location.href : undefined,
          referrer_url: typeof document !== 'undefined' ? document.referrer : undefined,
        },
        user?.id ?? null,
      )
    },
    [isLogin, user?.id],
  )

  const removeManyFromCart = useCallback(
    async (ids: string[]) => {
      if (!isLogin) {
        const cart = getGuestCart().filter(
          (item) =>
            !ids.includes(item.id) &&
            !ids.includes(item.product?.id || '') &&
            !ids.includes(item.roomset?.id || ''),
        )
        saveGuestCart(cart)
        setCartItems(cart as CartItem[])
        return
      }

      const [, error] = await cartModel.deleteMany(ids)
      if (error) return

      setCartItems((prev) => prev.filter((item) => !ids.includes(item.id)))
    },
    [isLogin],
  )

  const clearCart = useCallback(async () => {
    if (!isLogin) {
      clearGuestCart()
      setCartItems([])
      return
    }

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
    [
      cartItems,
      addToCart,
      updateCart,
      removeFromCart,
      removeManyFromCart,
      clearCart,
    ],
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

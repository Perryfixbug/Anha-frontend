/* eslint-disable react-hooks/exhaustive-deps */

'use client'

import { cartModel } from '@/services/models/cartModel'
import { CartItem, CartItemType, Product, RoomSet } from '@/types'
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
  addToCart: (
    item: Product | RoomSet,
    quantity: number,
    type: CartItemType,
  ) => Promise<void>
  updateCart: (id: string, quantity: number) => Promise<void>
  removeFromCart: (id: string) => Promise<void>
  removeManyFromCart: (ids: string[]) => Promise<void>
  clearCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const CartContextProvider = ({ children }: { children: ReactNode }) => {
  const { isLogin, user } = useAuthContext()
  const pathname = usePathname()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const pendingUpdates = useRef<Record<string, number>>({})

  // Logic từ feat/ADMIN: Xác định nếu đang ở trang quản trị
  const isAdminRoute = pathname?.startsWith('/admin')

  useEffect(() => {
    const fetchCart = async () => {
      // Nếu là Admin, không tải giỏ hàng cá nhân để tối ưu hiệu năng
      if (isAdminRoute) {
        setCartItems([])
        return
      }

      // Logic cho khách (Guest) từ nhánh main
      if (!isLogin) {
        setCartItems(getGuestCart() as any)
        return
      }

      // Logic cho User đã đăng nhập từ nhánh main:
      // Tự động gộp giỏ hàng tạm dưới máy vào server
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

    const entries = Object.entries(updates)

    await Promise.all(
      entries.map(([id, quantity]) => cartModel.updateItem(id, quantity)),
    )
  }, [])

  const debounceSync = useDebouncedCallback(syncServer, 500)

  const addToCart = useCallback(
    async (item: Product | RoomSet, quantity: number, type: CartItemType) => {
      const isProduct = type === CartItemType.PRODUCT // Product-specific field
      const isRoomSet = type === CartItemType.ROOMSET // RoomSet-specific field

      // GUEST
      if (!isLogin) {
        const cart = getGuestCart()
        const itemId = item.id
        const existed = cart.find(
          (i) =>
            (isProduct && i.product?.id === itemId) ||
            (!isProduct && i.roomset?.id === itemId),
        )

        if (existed) {
          existed.quantity += quantity
        } else {
          cart.push({
            id: itemId,
            ...(isProduct ? { product: item } : { roomset: item }),
            quantity,
            type,
          } as any)
        }

        saveGuestCart(cart)
        setCartItems(cart as any)
        toast.success('Đã thêm vào giỏ hàng')
        return
      }

      // USER
      const [cartItem, error] = await cartModel.addItem({
        productId: isProduct ? item.id : undefined,
        roomsetId: isRoomSet ? item.id : undefined,
        quantity,
      })

      if (error) {
        toast.error('Không thể thêm vào giỏ hàng')
        return
      }

      toast.success('Đã thêm vào giỏ hàng')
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
        const item = cart.find(
          (i) => i.product?.id === id || i.roomset?.id === id,
        )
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
        const cart = getGuestCart().filter(
          (item) => item.product?.id !== id && item.roomset?.id !== id,
        )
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
          (item) =>
            !ids.includes(item.product?.id || '') &&
            !ids.includes(item.roomset?.id || ''),
        )
        saveGuestCart(cart)
        setCartItems(cart as any)
        return
      }

      // USER
      const [, error] = await cartModel.deleteMany(ids)
      if (error) return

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

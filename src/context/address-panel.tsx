'use client'

import { Address } from '@/types'
import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useMemo,
  useCallback,
  useEffect,
} from 'react'
import { useAuthContext } from './auth'

type AddressMode = 'select' | 'add'

interface AddressContextType {
  isOpen: boolean
  mode: AddressMode
  deliveryTo: Address | undefined
  addresses: Address[] | undefined
  onChangeDeliveryTo: (add: Address) => void
  openSelect: () => void
  openAdd: () => void
  close: () => void
}

// const mockAddress: Address = {
//   id: "123",
//   name: "Hieu",
//   phone: "0962471166",
//   city: "Hanoi",
//   ward: "Hoang Mai",
//   street: "Kim Giang",
//   is_default: true
// }

const AddressContext = createContext<AddressContextType | undefined>(undefined)

export function AddressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthContext()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<AddressMode>('select')
  const [addresses, setAddresses] = useState<Address[] | undefined>(undefined)
  const [deliveryTo, setDeliveryTo] = useState<Address | undefined>(undefined)

  const openSelect = useCallback(() => {
    setMode('select')
    setIsOpen(true)
  }, [])

  const openAdd = useCallback(() => {
    setMode('add')
    setIsOpen(true)
  }, [])

  const close = useCallback(() => setIsOpen(false), [])

  const onChangeDeliveryTo = useCallback((add: Address) => {
    setDeliveryTo(add)
  }, [])

  useEffect(() => {
    if (user?.addresses.length === 0) return

    setAddresses(user?.addresses)
    setDeliveryTo(
      user?.addresses.find((a) => a.is_default) ?? user?.addresses[0],
    )
  }, [user])

  const contextValues = useMemo(
    () => ({
      isOpen,
      mode,
      addresses,
      deliveryTo,
      onChangeDeliveryTo,
      openSelect,
      openAdd,
      close,
    }),
    [
      isOpen,
      mode,
      openSelect,
      openAdd,
      close,
      addresses,
      deliveryTo,
      onChangeDeliveryTo,
    ],
  )

  return (
    <AddressContext.Provider value={contextValues}>
      {children}
    </AddressContext.Provider>
  )
}

export const useAddress = () => {
  const ctx = useContext(AddressContext)
  if (!ctx) throw new Error('useAddress must in provider')
  return ctx
}

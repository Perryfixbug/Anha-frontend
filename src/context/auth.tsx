'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react'

import { authModel } from '@/services/models/authModel'
import { User } from '@/types'

interface AuthContextValues {
  user: User | null
  isLogin: boolean
  loading: boolean

  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  fetchProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValues | undefined>(undefined)

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const isLogin = !!user

  /* ---------- profile ---------- */

  const fetchProfile = useCallback(async () => {
    const [data, error] = await authModel.getProfile()

    if (error || !data) {
      setUser(null)
      return
    }

    setUser(data)
  }, [])

  /* ---------- login ---------- */

  const login = useCallback(
    async (email: string, password: string) => {
      const [, error] = await authModel.login(email, password)

      if (error) {
        setUser(null)
        return false
      }

      await fetchProfile()
      return true
    },
    [fetchProfile],
  )

  /* ---------- logout ---------- */

  const logout = useCallback(async () => {
    await authModel.logout()
    setUser(null)
  }, [])

  /* ---------- restore session (NOT refresh token) ---------- */

  useEffect(() => {
    const init = async () => {
      await fetchProfile() // chỉ check cookie còn valid không
      setLoading(false)
    }

    init()
  }, [fetchProfile])

  const contextValue = useMemo(
    () => ({
      user,
      isLogin,
      loading,
      login,
      logout,
      fetchProfile,
    }),
    [user, isLogin, loading, login, logout, fetchProfile],
  )

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  )
}

export const useAuthContext = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('AuthContext missing')
  return ctx
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthUser } from '../types'
import { loadJSON, saveJSON } from '../utils/storage'

const STORAGE_KEY = 'tmp_demo_auth'

interface AuthContextValue {
  user: AuthUser | null
  login: (user: AuthUser) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadJSON<AuthUser | null>(STORAGE_KEY, null))

  useEffect(() => {
    saveJSON(STORAGE_KEY, user)
  }, [user])

  const login = (nextUser: AuthUser) => setUser(nextUser)
  const logout = () => setUser(null)

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

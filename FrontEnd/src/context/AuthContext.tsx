import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthUser } from '../types'
import { loadJSON, saveJSON } from '../utils/storage'

const USER_KEY = 'matchpoint_auth_user'

interface AuthContextValue {
  user: AuthUser | null
  login: (name: string, email?: string) => void
  updateProfile: (updates: Partial<AuthUser>) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadJSON<AuthUser | null>(USER_KEY, null))

  useEffect(() => {
    saveJSON(USER_KEY, user)
  }, [user])

  const login = (name: string, email = '') => {
    setUser({
      name,
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@matchpoint.app`,
      role: 'Coach',
    })
  }

  const updateProfile = (updates: Partial<AuthUser>) => {
    setUser((current) => {
      if (!current) return current
      return { ...current, ...updates }
    })
  }

  const logout = () => setUser(null)

  return <AuthContext.Provider value={{ user, login, updateProfile, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

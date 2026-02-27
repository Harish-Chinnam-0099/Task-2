import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { AuthUser } from '@/types'

// ── Types ───────────────────────────────────────────────────────────────
type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  login: (user: AuthUser) => void
  logout: () => void
}

// ── Storage helpers ─────────────────────────────────────────────────────
const STORAGE_KEY = 'recipes_auth'

function loadFromStorage(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveToStorage(user: AuthUser | null) {
  if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  else localStorage.removeItem(STORAGE_KEY)
}

// ── Context ─────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadFromStorage)

  const login = useCallback((u: AuthUser) => {
    setUser(u)
    saveToStorage(u)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    saveToStorage(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token: user?.token ?? null, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook for components
export function useAuth() {
  return useContext(AuthContext)
}

// Standalone getter for beforeLoad (no hooks)
export function getAuthFromStorage(): { isAuthenticated: boolean; token: string | null } {
  const user = loadFromStorage()
  return { isAuthenticated: !!user, token: user?.token ?? null }
}
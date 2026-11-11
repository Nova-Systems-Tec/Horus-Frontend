import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, tokenStore } from '../api'

export type Role = 'admin' | 'editor' | 'user' | 'viewer'

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  editor: 'Editor',
  user: 'Usuario',
  viewer: 'Solo lectura',
}

const STORAGE_KEY = 'osint-portal-auth'

interface StoredSession {
  email: string
  role: Role
}

interface AuthContextValue {
  isAuthenticated: boolean
  userEmail: string | null
  role: Role | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readSession(): StoredSession | null {
  const raw = sessionStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredSession
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => readSession())

  async function login(email: string, password: string) {
    try {
      const res = await api.login(email.trim(), password)
      tokenStore.set(res.token)
      const next: StoredSession = { email: res.username, role: res.role }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSession(next)
      return true
    } catch {
      return false
    }
  }

  function logout() {
    tokenStore.clear()
    sessionStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!session,
        userEmail: session?.email ?? null,
        role: session?.role ?? null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

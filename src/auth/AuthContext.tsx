import { createContext, useContext, useState, type ReactNode } from 'react'

export type Role = 'admin' | 'editor' | 'user' | 'viewer'

export interface DemoAccount {
  email: string
  password: string
  role: Role
  label: string
}

// Demo-only accounts: this app has no real backend, so auth + roles are a local mock.
export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'admin', password: 'admin123', role: 'admin', label: 'Administrador' },
  { email: 'editor', password: 'editor123', role: 'editor', label: 'Editor (acomoda módulos)' },
  { email: 'user', password: 'user123', role: 'user', label: 'Usuario estándar' },
  { email: 'viewer', password: 'viewer123', role: 'viewer', label: 'Solo lectura' },
]

const STORAGE_KEY = 'osint-portal-auth'

interface StoredSession {
  email: string
  role: Role
}

interface AuthContextValue {
  isAuthenticated: boolean
  userEmail: string | null
  role: Role | null
  login: (email: string, password: string) => boolean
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

  function login(email: string, password: string) {
    const account = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password,
    )
    if (!account) return false
    const next: StoredSession = { email: account.email, role: account.role }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
    return true
  }

  function logout() {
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

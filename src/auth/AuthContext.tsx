import { createContext, useContext, useState, type ReactNode } from 'react'

// Demo-only credentials: this app has no real backend, so auth is a local mock.
export const DEMO_EMAIL = 'admin'
export const DEMO_PASSWORD = 'admin123'

const STORAGE_KEY = 'osint-portal-auth'

interface AuthContextValue {
  isAuthenticated: boolean
  userEmail: string | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(() => sessionStorage.getItem(STORAGE_KEY))

  function login(email: string, password: string) {
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      sessionStorage.setItem(STORAGE_KEY, email)
      setUserEmail(email)
      return true
    }
    return false
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY)
    setUserEmail(null)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!userEmail, userEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

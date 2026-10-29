import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, tokenStore } from '../api'

export type Role = 'admin' | 'editor' | 'user' | 'viewer'

export interface DemoAccount {
  email: string
  password: string
  role: Role
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  editor: 'Editor',
  user: 'Usuario',
  viewer: 'Solo lectura',
}

// Demo-only accounts: this app has no real backend, so auth + roles are a local mock.
const DEFAULT_ACCOUNTS: DemoAccount[] = [
  { email: 'admin', password: 'admin123', role: 'admin' },
  { email: 'editor', password: 'editor123', role: 'editor' },
  { email: 'user', password: 'user123', role: 'user' },
  { email: 'viewer', password: 'viewer123', role: 'viewer' },
]

const STORAGE_KEY = 'osint-portal-auth'

interface StoredSession {
  email: string
  role: Role
}

export interface AccountInput {
  email: string
  password: string
  role: Role
}

interface AuthContextValue {
  isAuthenticated: boolean
  userEmail: string | null
  role: Role | null
  accounts: DemoAccount[]
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  addAccount: (account: AccountInput) => { ok: true } | { ok: false; error: string }
  updateAccount: (
    originalEmail: string,
    updates: { email: string; password?: string; role: Role },
  ) => { ok: true } | { ok: false; error: string }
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

function emailExists(accounts: DemoAccount[], email: string, exceptEmail?: string) {
  return accounts.some(
    (a) =>
      a.email.toLowerCase() === email.trim().toLowerCase() &&
      a.email.toLowerCase() !== (exceptEmail ?? '').toLowerCase(),
  )
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => readSession())
  const [accounts, setAccounts] = useState<DemoAccount[]>(DEFAULT_ACCOUNTS)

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

  function addAccount(account: AccountInput): { ok: true } | { ok: false; error: string } {
    const email = account.email.trim()
    if (!email || !account.password) {
      return { ok: false, error: 'Usuario y contraseña son obligatorios.' }
    }
    if (emailExists(accounts, email)) {
      return { ok: false, error: 'Ya existe un usuario con ese nombre.' }
    }
    setAccounts((prev) => [...prev, { email, password: account.password, role: account.role }])
    return { ok: true }
  }

  function updateAccount(
    originalEmail: string,
    updates: { email: string; password?: string; role: Role },
  ): { ok: true } | { ok: false; error: string } {
    const email = updates.email.trim()
    if (!email) {
      return { ok: false, error: 'El nombre de usuario no puede estar vacío.' }
    }
    if (emailExists(accounts, email, originalEmail)) {
      return { ok: false, error: 'Ya existe un usuario con ese nombre.' }
    }
    setAccounts((prev) =>
      prev.map((a) =>
        a.email.toLowerCase() === originalEmail.toLowerCase()
          ? { email, role: updates.role, password: updates.password ? updates.password : a.password }
          : a,
      ),
    )
    if (session?.email.toLowerCase() === originalEmail.toLowerCase()) {
      const next: StoredSession = { email, role: updates.role }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSession(next)
    }
    return { ok: true }
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!session,
        userEmail: session?.email ?? null,
        role: session?.role ?? null,
        accounts,
        login,
        logout,
        addAccount,
        updateAccount,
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

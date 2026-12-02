import type { Domain } from './data/mockData'
import type { Role } from './auth/AuthContext'

const BASE = import.meta.env.VITE_API_URL ?? '/api'
const TOKEN_KEY = 'osint-portal-token'
const SESSION_KEY = 'osint-portal-auth'

export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t: string) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get()
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  if (!res.ok) {
    // Sesión vencida o token inválido: se limpia y se vuelve al login.
    if (res.status === 401 && token && path !== '/auth/login') {
      tokenStore.clear()
      sessionStorage.removeItem(SESSION_KEY)
      window.location.assign('/login')
    }
    let detail = res.statusText
    try {
      detail = (await res.json()).detail ?? detail
    } catch {
      /* respuesta sin JSON */
    }
    throw new ApiError(res.status, typeof detail === 'string' ? detail : 'Datos inválidos.')
  }
  return res.json() as Promise<T>
}

export interface LoginResponse {
  token: string
  username: string
  role: Role
}

export interface ApiUser {
  id: number
  username: string
  role: Role
  createdAt: string
}

export interface ReportResponse {
  markdown: string
  generatedBy: 'groq' | 'plantilla'
  model: string | null
  generatedAt: string
  scope: string
  notice: string | null
}

export type ScanStatus = 'en_progreso' | 'completado' | 'fallido'

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  listDomains: () => request<Domain[]>('/domains'),
  authorizeDomain: (nombre: string) =>
    request<Domain>('/domains', { method: 'POST', body: JSON.stringify({ nombre }) }),
  startScan: (domainId: string) =>
    request<{ scanId: number; status: ScanStatus }>(`/domains/${domainId}/scan`, { method: 'POST' }),
  scanStatus: (scanId: number) => request<{ scanId: number; status: ScanStatus }>(`/scans/${scanId}`),
  generateReport: (domainId: string | null) =>
    request<ReportResponse>('/reports', {
      method: 'POST',
      body: JSON.stringify({ domainId: domainId === null ? null : Number(domainId) }),
    }),
  listUsers: () => request<ApiUser[]>('/users'),
  createUser: (data: { username: string; password: string; role: Role }) =>
    request<ApiUser>('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: number, data: { username?: string; password?: string; role?: Role }) =>
    request<ApiUser>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUser: (id: number) =>
    request<{ ok: boolean; deletedId: number; username: string }>(`/users/${id}`, { method: 'DELETE' }),
}

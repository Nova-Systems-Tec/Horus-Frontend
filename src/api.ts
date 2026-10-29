import type { Domain } from './data/mockData'
import type { Role } from './auth/AuthContext'

const BASE = import.meta.env.VITE_API_URL ?? '/api'
const TOKEN_KEY = 'osint-portal-token'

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
    let detail = res.statusText
    try {
      detail = (await res.json()).detail ?? detail
    } catch {
      /* respuesta sin JSON */
    }
    throw new ApiError(res.status, typeof detail === 'string' ? detail : 'Error de la API')
  }
  return res.json() as Promise<T>
}

export interface LoginResponse {
  token: string
  username: string
  role: Role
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
}


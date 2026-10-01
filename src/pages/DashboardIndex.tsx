import { Navigate, useOutletContext } from 'react-router-dom'
import type { DashboardContext } from '../layouts/AppShell'

export function DashboardIndex() {
  const { domains } = useOutletContext<DashboardContext>()
  if (domains.length === 0) {
    return <div className="text-slate-400">No hay dominios autorizados todavía.</div>
  }
  return <Navigate to={`/dashboard/${domains[0].id}`} replace />
}

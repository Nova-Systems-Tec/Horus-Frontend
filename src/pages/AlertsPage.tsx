import { Link, useOutletContext } from 'react-router-dom'
import { CATEGORY_LABELS } from '../data/mockData'
import { SeverityBadge } from '../components/Badges'
import type { DashboardContext } from '../layouts/AppShell'

const SEVERITY_ORDER = { Alta: 0, Media: 1, Baja: 2 } as const

export function AlertsPage() {
  const { domains } = useOutletContext<DashboardContext>()
  const alerts = domains
    .flatMap((domain) => domain.findings.map((finding) => ({ ...finding, domainId: domain.id, domainName: domain.name })))
    .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Alerts</h2>
        <p className="text-sm text-slate-500">Hallazgos de todos los dominios autorizados, ordenados por criticidad.</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6">
        {alerts.length > 0 ? (
          <ul className="space-y-2">
            {alerts.map((alert) => (
              <li
                key={`${alert.domainId}-${alert.id}`}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0a0f1a] px-4 py-3"
              >
                <div>
                  <p className="text-sm text-white">{alert.title}</p>
                  <p className="text-xs text-slate-500">
                    <Link to={`/dashboard/${alert.domainId}`} className="hover:text-teal-400">
                      {alert.domainName}
                    </Link>
                    {' · '}
                    {CATEGORY_LABELS[alert.category]}
                  </p>
                </div>
                <SeverityBadge severity={alert.severity} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">No hay alertas registradas todavía.</p>
        )}
      </div>
    </div>
  )
}

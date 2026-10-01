import { useOutletContext, useParams } from 'react-router-dom'
import { FileWarning, RefreshCw, Server, Settings, UserRound } from 'lucide-react'
import { CATEGORY_LABELS, type CategoryKey, type Finding } from '../data/mockData'
import { ScoreGauge } from '../components/ScoreGauge'
import { RiskBadge, SeverityBadge } from '../components/Badges'
import { HistoryChart } from '../components/HistoryChart'
import type { DashboardContext } from '../layouts/AppShell'

const CATEGORY_ICONS: Record<CategoryKey, typeof Server> = {
  infraestructura: Server,
  identidad: UserRound,
  configuracion: Settings,
  fugas: FileWarning,
}

const SEVERITY_ORDER: Record<Finding['severity'], number> = { Alta: 0, Media: 1, Baja: 2 }

export function DomainView() {
  const { domainId } = useParams<{ domainId: string }>()
  const { domains, runScan, scanningId } = useOutletContext<DashboardContext>()
  const domain = domains.find((d) => d.id === domainId)

  if (!domain) {
    return (
      <div className="flex h-full items-center justify-center text-slate-400">
        Selecciona un dominio de la lista para ver su detalle.
      </div>
    )
  }

  const isScanning = scanningId === domain.id
  const sortedFindings = [...domain.findings].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-white">{domain.name}</h2>
          <p className="text-sm text-slate-500">Último escaneo: {domain.lastScan}</p>
        </div>
        <button
          onClick={() => runScan(domain.id)}
          disabled={isScanning}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-teal-400 to-teal-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-teal-500/20 transition hover:scale-[1.02] hover:shadow-teal-500/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
        >
          <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
          {isScanning ? 'Escaneando...' : 'Escanear'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6 transition hover:border-slate-700">
          <p className="mb-4 text-sm font-semibold text-slate-300">Score global</p>
          <div className="flex flex-col items-center gap-3">
            <ScoreGauge score={domain.score} />
            <RiskBadge risk={domain.riskLabel} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6 lg:col-span-2">
          <p className="mb-4 text-sm font-semibold text-slate-300">Desglose por categoría</p>
          <div className="grid grid-cols-2 gap-4">
            {(Object.keys(domain.categories) as CategoryKey[]).map((key) => {
              const Icon = CATEGORY_ICONS[key]
              const value = domain.categories[key]
              return (
                <div
                  key={key}
                  className="rounded-xl border border-slate-800 bg-[#0d1524] p-4 transition hover:border-teal-400/30 hover:bg-[#0f1a2e]"
                >
                  <div className="mb-2 flex items-center gap-2 text-slate-300">
                    <Icon className="h-4 w-4 text-teal-400" />
                    <span className="text-sm font-medium">{CATEGORY_LABELS[key]}</span>
                  </div>
                  <div className="mb-1 h-1.5 w-full rounded-full bg-slate-800">
                    <div
                      className="h-1.5 rounded-full bg-gradient-to-r from-teal-400 to-teal-300 transition-all duration-700"
                      style={{ width: `${Math.max(2, value)}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{value} / 100</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
        <p className="mb-2 text-sm font-semibold text-slate-300">Histórico de escaneos</p>
        {domain.history.length > 0 ? (
          <HistoryChart history={domain.history} />
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">Aún no hay escaneos registrados para este dominio.</p>
        )}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
        <p className="mb-4 text-sm font-semibold text-slate-300">Hallazgos (ordenados por criticidad)</p>
        {sortedFindings.length > 0 ? (
          <ul className="space-y-2">
            {sortedFindings.map((finding) => (
              <li
                key={finding.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0d1524] px-4 py-3 transition hover:border-slate-700"
              >
                <div>
                  <p className="text-sm text-white">{finding.title}</p>
                  <p className="text-xs text-slate-500">{CATEGORY_LABELS[finding.category]}</p>
                </div>
                <SeverityBadge severity={finding.severity} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">Sin hallazgos registrados todavía.</p>
        )}
      </div>
    </div>
  )
}

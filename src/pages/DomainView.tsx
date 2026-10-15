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
  const { domains, runScan, scanningId, moduleConfig, canScan } = useOutletContext<DashboardContext>()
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
  const visibleModules = moduleConfig.filter((m) => m.visible)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">{domain.name}</h2>
          <p className="text-sm text-slate-500">Último escaneo: {domain.lastScan}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0e1526] px-3 py-1.5">
            <span className="text-sm font-semibold text-white">{domain.score}</span>
            <RiskBadge risk={domain.riskLabel} />
          </div>
          {canScan && (
            <button
              onClick={() => runScan(domain.id)}
              disabled={isScanning}
              className="flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? 'Escaneando...' : 'Escanear'}
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6">
        <p className="mb-4 text-sm font-semibold text-slate-300">Módulos de superficie de ataque</p>
        {visibleModules.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {visibleModules.map(({ key }) => {
              const Icon = CATEGORY_ICONS[key]
              const value = domain.categories[key]
              return (
                <div key={key} className="flex flex-col items-center gap-3 rounded-lg border border-slate-800 bg-[#0a0f1a] p-4">
                  <ScoreGauge score={value} size={76} />
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Icon className="h-3.5 w-3.5 text-teal-400" />
                    <span className="text-xs font-medium">{CATEGORY_LABELS[key]}</span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">
            Un administrador o editor ocultó todos los módulos para este rol.
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6">
        <p className="mb-2 text-sm font-semibold text-slate-300">Gráfica de Problemas Históricos</p>
        {domain.history.length > 0 ? (
          <HistoryChart history={domain.history} />
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">Aún no hay escaneos registrados para este dominio.</p>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6">
        <p className="mb-1 text-sm font-semibold text-slate-300">Lista de problemas activos</p>
        <p className="mb-4 text-xs text-slate-500">Ordenados por criticidad</p>
        {sortedFindings.length > 0 ? (
          <ul className="space-y-2">
            {sortedFindings.map((finding) => (
              <li
                key={finding.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0a0f1a] px-4 py-3"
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

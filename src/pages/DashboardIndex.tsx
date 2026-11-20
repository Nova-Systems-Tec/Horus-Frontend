import { Link, useOutletContext } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FileWarning,
  Globe,
  Plus,
  RefreshCw,
  Server,
  Settings,
  UserRound,
} from 'lucide-react'
import {
  CATEGORY_LABELS,
  riskFromScore,
  type CategoryKey,
  type Finding,
  type HistoryPoint,
} from '../data/mockData'
import { RiskBadge, SeverityBadge } from '../components/Badges'
import { ScoreGauge } from '../components/ScoreGauge'
import { HistoryChart } from '../components/HistoryChart'
import type { DashboardContext } from '../layouts/AppShell'

const CATEGORY_ICONS: Record<CategoryKey, typeof Server> = {
  infraestructura: Server,
  identidad: UserRound,
  configuracion: Settings,
  fugas: FileWarning,
}

const SEVERITY_ORDER: Record<Finding['severity'], number> = {
  Alta: 0,
  Media: 1,
  Baja: 2,
}

function barColorByScore(score: number) {
  if (score >= 60) return 'from-red-500/80 to-red-400'
  if (score >= 30) return 'from-amber-500/80 to-amber-400'
  return 'from-teal-500/80 to-emerald-400'
}

export function DashboardIndex() {
  const {
    domains,
    runScan,
    scanningId,
    moduleConfig,
    canScan,
    canAuthorizeDomain,
    openAuthorizeModal,
  } = useOutletContext<DashboardContext>()

  const totalDomains = domains.length

  const globalScore =
    totalDomains > 0
      ? Math.round(domains.reduce((acc, d) => acc + d.score, 0) / totalDomains)
      : 0
  const globalRisk = riskFromScore(globalScore)

  const criticalRiskDomains = domains.filter((d) => d.riskLabel === 'Crítico').length
  const highRiskDomains = domains.filter((d) => d.riskLabel === 'Alto').length
  const mediumRiskDomains = domains.filter((d) => d.riskLabel === 'Medio').length
  const lowRiskDomains = domains.filter((d) => d.riskLabel === 'Bajo').length

  const allFindings = domains
    .flatMap((d) =>
      d.findings.map((f) => ({
        ...f,
        domainId: d.id,
        domainName: d.name,
      })),
    )
    .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])

  const highFindings = allFindings.filter((f) => f.severity === 'Alta').length
  const mediumFindings = allFindings.filter((f) => f.severity === 'Media').length
  const lowFindings = allFindings.filter((f) => f.severity === 'Baja').length
  const totalFindings = allFindings.length

  const sortedDomains = [...domains].sort((a, b) => b.score - a.score)
  const topDomain = sortedDomains[0] ?? null
  const visibleModules = moduleConfig.filter((m) => m.visible)

  const categoryStats = (Object.keys(CATEGORY_LABELS) as CategoryKey[]).reduce(
    (acc, key) => {
      const avg =
        totalDomains > 0
          ? Math.round(domains.reduce((sum, d) => sum + (d.categories[key] ?? 0), 0) / totalDomains)
          : 0
      const findingsCount = allFindings.filter((f) => f.category === key).length
      acc[key] = { avg, findingsCount }
      return acc
    },
    {} as Record<CategoryKey, { avg: number; findingsCount: number }>,
  )

  const historyMap = new Map<string, { sum: number; count: number }>()
  for (const domain of domains) {
    for (const point of domain.history) {
      const prev = historyMap.get(point.date) ?? { sum: 0, count: 0 }
      historyMap.set(point.date, { sum: prev.sum + point.score, count: prev.count + 1 })
    }
  }
  const consolidatedHistory: HistoryPoint[] = Array.from(historyMap.entries())
    .map(([date, { sum, count }]) => ({
      date,
      score: Math.round(sum / count),
    }))
    .slice(-6)

  if (totalDomains === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#0e1526] p-10 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 ring-1 ring-teal-500/30">
          <Globe className="h-6 w-6 text-teal-400" />
        </div>
        <h2 className="font-display text-lg font-semibold text-white">
          No hay dominios autorizados todavía
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-400">
          Autoriza tu primer dominio para visualizar el resumen global de superficie de ataque.
        </p>
        {canAuthorizeDomain && (
          <button
            onClick={openAuthorizeModal}
            className="mt-5 flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            <Plus className="h-4 w-4" /> Autorizar dominio
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Encabezado limpio, alineado al estilo de DomainView */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">Resumen Global</h2>
          <p className="text-sm text-slate-500">
            Panorama consolidado de {totalDomains}{' '}
            {totalDomains === 1 ? 'dominio autorizado' : 'dominios autorizados'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0e1526] px-3 py-1.5">
            <span className="text-xs text-slate-400">Score global</span>
            <span className="text-sm font-semibold text-white">{globalScore}</span>
            <RiskBadge risk={globalRisk} />
          </div>
          {canAuthorizeDomain && (
            <button
              onClick={openAuthorizeModal}
              className="flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
            >
              <Plus className="h-4 w-4" /> Autorizar dominio
            </button>
          )}
        </div>
      </div>

      {/* 3 Tarjetas de Resumen Ejecutivo */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Card 1: Score Global */}
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0e1526] p-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-400">Exposición Global Promedio</p>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-3xl font-semibold text-white">{globalScore}</span>
              <RiskBadge risk={globalRisk} />
            </div>
            {topDomain && (
              <p className="pt-1 text-xs text-slate-500">
                Mayor riesgo:{' '}
                <Link
                  to={`/dashboard/${topDomain.id}`}
                  className="font-medium text-slate-300 hover:text-teal-400"
                >
                  {topDomain.name} ({topDomain.score})
                </Link>
              </p>
            )}
          </div>
          <ScoreGauge score={globalScore} size={76} />
        </div>

        {/* Card 2: Dominios Autorizados */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0e1526] p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Dominios Monitoreados</p>
              <p className="mt-1.5 font-display text-3xl font-semibold text-white">
                {totalDomains}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10">
              <Globe className="h-4 w-4 text-teal-400" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-rose-600/10 px-2.5 py-1 font-medium text-rose-400">
              {criticalRiskDomains} Crítico
            </span>
            <span className="rounded-md bg-red-500/10 px-2.5 py-1 font-medium text-red-400">
              {highRiskDomains} Alto
            </span>
            <span className="rounded-md bg-amber-500/10 px-2.5 py-1 font-medium text-amber-400">
              {mediumRiskDomains} Medio
            </span>
            <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-400">
              {lowRiskDomains} Bajo
            </span>
          </div>
        </div>

        {/* Card 3: Hallazgos Activos */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0e1526] p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Hallazgos Activos Totales</p>
              <p className="mt-1.5 font-display text-3xl font-semibold text-white">
                {totalFindings}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              {totalFindings > 0 && (
                <>
                  <div
                    className="bg-red-400"
                    style={{ width: `${(highFindings / totalFindings) * 100}%` }}
                  />
                  <div
                    className="bg-amber-400"
                    style={{ width: `${(mediumFindings / totalFindings) * 100}%` }}
                  />
                  <div
                    className="bg-emerald-400"
                    style={{ width: `${(lowFindings / totalFindings) * 100}%` }}
                  />
                </>
              )}
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>{highFindings} Alta</span>
              <span>{mediumFindings} Media</span>
              <span>{lowFindings} Baja</span>
            </div>
          </div>
        </div>
      </div>

      {/* Módulos de Superficie de Ataque (mismo lenguaje visual limpio que DomainView) */}
      <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-300">
            Promedio global por módulo de superficie de ataque
          </p>
          <span className="text-xs text-slate-500">Consolidado de todos los dominios</span>
        </div>

        {visibleModules.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {visibleModules.map(({ key }) => {
              const Icon = CATEGORY_ICONS[key]
              const stat = categoryStats[key]
              return (
                <div
                  key={key}
                  className="flex flex-col items-center gap-3 rounded-lg border border-slate-800 bg-[#0a0f1a] p-5"
                >
                  <ScoreGauge score={stat.avg} size={76} />
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Icon className="h-3.5 w-3.5 text-teal-400" />
                    <span className="text-xs font-medium">{CATEGORY_LABELS[key]}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {stat.findingsCount} {stat.findingsCount === 1 ? 'hallazgo' : 'hallazgos'}
                  </span>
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

      {/* Dominios Autorizados + Evolución Histórica en 2 columnas limpias */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lista unificada de dominios */}
        <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-300">Estado por dominio</p>
              <p className="text-xs text-slate-500">
                Haz clic en un dominio para abrir su dashboard detallado
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {sortedDomains.map((domain) => {
              const isScanning = scanningId === domain.id
              const widthPct = Math.max(4, Math.min(100, domain.score))

              return (
                <div
                  key={domain.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 bg-[#0a0f1a] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <Link
                        to={`/dashboard/${domain.id}`}
                        className="truncate text-sm font-semibold text-white transition hover:text-teal-400"
                      >
                        {domain.name}
                      </Link>
                      <RiskBadge risk={domain.riskLabel} />
                      <span className="text-xs text-slate-500">
                        · {domain.findings.length}{' '}
                        {domain.findings.length === 1 ? 'hallazgo' : 'hallazgos'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${barColorByScore(domain.score)} transition-all duration-500`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-xs font-semibold text-slate-300">
                        {domain.score}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Último escaneo: {domain.lastScan}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {canScan && (
                      <button
                        onClick={() => void runScan(domain.id)}
                        disabled={isScanning || scanningId !== null}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-teal-500/50 hover:text-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                        {isScanning ? 'Escaneando' : 'Escanear'}
                      </button>
                    )}
                    <Link
                      to={`/dashboard/${domain.id}`}
                      className="flex items-center gap-1 rounded-lg bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-teal-500 hover:text-slate-950"
                    >
                      Ver <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Gráfica histórica global */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0e1526] p-6 lg:col-span-5">
          <div>
            <p className="mb-1 text-sm font-semibold text-slate-300">
              Evolución histórica promedio
            </p>
            <p className="mb-6 text-xs text-slate-500">
              Tendencia global de riesgo en los últimos escaneos
            </p>
          </div>

          {consolidatedHistory.length > 0 ? (
            <HistoryChart history={consolidatedHistory} />
          ) : (
            <p className="py-12 text-center text-sm text-slate-500">
              Aún no hay historial de escaneos registrado.
            </p>
          )}
        </div>
      </div>

      {/* Hallazgos Activos Prioritarios */}
      <div className="rounded-xl border border-slate-800 bg-[#0e1526] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-300">Hallazgos recientes</p>
            <p className="text-xs text-slate-500">
              Principales problemas activos en todos los dominios
            </p>
          </div>
          {totalFindings > 0 && (
            <Link
              to="/dashboard/alerts"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-400 hover:text-teal-300"
            >
              Ver todos ({totalFindings}) <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {allFindings.length > 0 ? (
          <ul className="space-y-2">
            {allFindings.slice(0, 5).map((finding) => (
              <li
                key={`${finding.domainId}-${finding.id}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0a0f1a] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-white">{finding.title}</p>
                  <p className="text-xs text-slate-500">
                    <Link
                      to={`/dashboard/${finding.domainId}`}
                      className="font-medium text-teal-400/90 hover:text-teal-300"
                    >
                      {finding.domainName}
                    </Link>{' '}
                    · {CATEGORY_LABELS[finding.category]}
                  </p>
                </div>
                <SeverityBadge severity={finding.severity} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Sin hallazgos registrados todavía.</span>
          </div>
        )}
      </div>
    </div>
  )
}

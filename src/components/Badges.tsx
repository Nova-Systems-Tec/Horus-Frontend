import type { RiskLabel, Severity } from '../data/mockData'

const SEVERITY_STYLES: Record<Severity, string> = {
  Alta: 'bg-red-500/15 text-red-400 border border-red-500/30',
  Media: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  Baja: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
}

const RISK_STYLES: Record<RiskLabel, string> = {
  Crítico: 'bg-rose-600/20 text-rose-400 border border-rose-600/40',
  Alto: 'bg-red-500/15 text-red-400 border border-red-500/30',
  Medio: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  Bajo: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${SEVERITY_STYLES[severity]}`}>
      {severity}
    </span>
  )
}

export function RiskBadge({ risk }: { risk: RiskLabel }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${RISK_STYLES[risk]}`}>
      {risk}
    </span>
  )
}

import { Navigate, useOutletContext } from 'react-router-dom'
import { Download } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { RiskBadge } from '../components/Badges'
import { AiReportPanel } from '../components/AiReportPanel'
import type { DashboardContext } from '../layouts/AppShell'

export function ReportsPage() {
  const { role } = useAuth()
  const { domains } = useOutletContext<DashboardContext>()

  if (role !== 'admin' && role !== 'editor') {
    return <Navigate to="/dashboard" replace />
  }

  function countSeverity(domainId: string, severity: 'Alta' | 'Media' | 'Baja') {
    const domain = domains.find((d) => d.id === domainId)
    return domain ? domain.findings.filter((f) => f.severity === severity).length : 0
  }

  function downloadCsv() {
    const header = ['Dominio', 'Score', 'Riesgo', 'Alta', 'Media', 'Baja', 'Último escaneo']
    const rows = domains.map((d) => [
      d.name,
      String(d.score),
      d.riskLabel,
      String(countSeverity(d.id, 'Alta')),
      String(countSeverity(d.id, 'Media')),
      String(countSeverity(d.id, 'Baja')),
      d.lastScan,
    ])
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `horus-reporte-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">Reportes</h2>
          <p className="text-sm text-slate-500">
            Resumen de riesgo por dominio, disponible para administradores y editores.
          </p>
        </div>
        <button
          onClick={downloadCsv}
          className="flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
        >
          <Download className="h-4 w-4" /> Descargar CSV
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0e1526]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Dominio</th>
              <th className="px-4 py-3 font-medium">Score</th>
              <th className="px-4 py-3 font-medium">Riesgo</th>
              <th className="px-4 py-3 font-medium">Alta</th>
              <th className="px-4 py-3 font-medium">Media</th>
              <th className="px-4 py-3 font-medium">Baja</th>
              <th className="px-4 py-3 font-medium">Último escaneo</th>
            </tr>
          </thead>
          <tbody>
            {domains.map((domain) => (
              <tr key={domain.id} className="border-b border-slate-800/60 last:border-0">
                <td className="px-4 py-3 text-white">{domain.name}</td>
                <td className="px-4 py-3 text-slate-300">{domain.score}</td>
                <td className="px-4 py-3">
                  <RiskBadge risk={domain.riskLabel} />
                </td>
                <td className="px-4 py-3 text-slate-300">{countSeverity(domain.id, 'Alta')}</td>
                <td className="px-4 py-3 text-slate-300">{countSeverity(domain.id, 'Media')}</td>
                <td className="px-4 py-3 text-slate-300">{countSeverity(domain.id, 'Baja')}</td>
                <td className="px-4 py-3 text-slate-500">{domain.lastScan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AiReportPanel domains={domains} />
    </div>
  )
}

import { useState, type ReactNode } from 'react'
import { Copy, Download, Sparkles } from 'lucide-react'
import { api, ApiError, type ReportResponse } from '../api'
import type { Domain } from '../data/mockData'

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.length > 4 && part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  )
}

// Renderizador mínimo de Markdown (títulos, listas, negritas). React escapa el texto,
// así que el contenido del modelo nunca se interpreta como HTML.
function renderMarkdown(md: string): ReactNode[] {
  const blocks: ReactNode[] = []
  let list: string[] = []
  const flush = () => {
    if (!list.length) return
    const items = list
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="ml-5 list-disc space-y-1 text-sm text-slate-300">
        {items.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </ul>,
    )
    list = []
  }

  for (const raw of md.split('\n')) {
    const line = raw.trim()
    const item = line.match(/^(?:[-*]|\d+\.)\s+(.*)$/)
    if (item) {
      list.push(item[1])
      continue
    }
    flush()
    if (!line) continue
    const key = `b-${blocks.length}`
    if (line.startsWith('### ')) {
      blocks.push(
        <h4 key={key} className="pt-2 text-sm font-semibold text-slate-200">
          {inline(line.slice(4))}
        </h4>,
      )
    } else if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={key} className="pt-3 font-display text-base font-semibold text-teal-400">
          {inline(line.slice(3))}
        </h3>,
      )
    } else if (line.startsWith('# ')) {
      blocks.push(
        <h2 key={key} className="font-display text-xl font-semibold text-white">
          {inline(line.slice(2))}
        </h2>,
      )
    } else if (/^_.*_$/.test(line)) {
      blocks.push(
        <p key={key} className="text-xs italic text-slate-500">
          {line.slice(1, -1)}
        </p>,
      )
    } else {
      blocks.push(
        <p key={key} className="text-sm leading-relaxed text-slate-300">
          {inline(line)}
        </p>,
      )
    }
  }
  flush()
  return blocks
}

export function AiReportPanel({ domains }: { domains: Domain[] }) {
  const [scope, setScope] = useState('all')
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<ReportResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function generate() {
    setLoading(true)
    setError(null)
    setCopied(false)
    try {
      setReport(await api.generateReport(scope === 'all' ? null : scope))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo generar el reporte.')
    } finally {
      setLoading(false)
    }
  }

  async function copy() {
    if (!report) return
    try {
      await navigator.clipboard.writeText(report.markdown)
      setCopied(true)
    } catch {
      setError('No se pudo copiar al portapapeles.')
    }
  }

  function download() {
    if (!report) return
    const blob = new Blob([report.markdown], { type: 'text/markdown;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `horus-reporte-${report.scope.replace(/[^a-z0-9.-]+/gi, '-')}-${new Date().toISOString().slice(0, 10)}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0e1526] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            <Sparkles className="h-5 w-5 text-teal-400" /> Reporte escrito con IA
          </h3>
          <p className="text-sm text-slate-500">
            Un modelo de lenguaje redacta el estado de riesgo a partir del último escaneo de cada dominio.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            disabled={loading}
            className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-200"
          >
            <option value="all">Toda la red (todos los dominios)</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <button
            onClick={generate}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" /> {loading ? 'Generando…' : 'Generar reporte'}
          </button>
        </div>
      </div>

      {loading && <p className="text-sm text-slate-400">El modelo está redactando el reporte, puede tardar unos segundos.</p>}
      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      {report && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
              {report.generatedBy === 'groq' ? `Redactado con IA (${report.model})` : 'Plantilla sin IA'}
            </span>
            <div className="flex gap-2">
              <button
                onClick={copy}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
              >
                <Copy className="h-3.5 w-3.5" /> {copied ? 'Copiado' : 'Copiar'}
              </button>
              <button
                onClick={download}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" /> Descargar .md
              </button>
            </div>
          </div>
          {report.notice && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">{report.notice}</p>
          )}
          <article className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1220] p-5">{renderMarkdown(report.markdown)}</article>
        </div>
      )}
    </div>
  )
}

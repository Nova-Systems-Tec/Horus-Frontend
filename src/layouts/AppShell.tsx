import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Plus, ShieldCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { AuthorizeDomainModal } from '../components/AuthorizeDomainModal'
import { RiskBadge } from '../components/Badges'
import { initialDomains, riskFromScore, type Domain } from '../data/mockData'

export interface DashboardContext {
  domains: Domain[]
  runScan: (domainId: string) => void
  scanningId: string | null
}

export function AppShell() {
  const { userEmail, logout } = useAuth()
  const navigate = useNavigate()
  const [domains, setDomains] = useState<Domain[]>(initialDomains)
  const [showAuthorize, setShowAuthorize] = useState(false)
  const [scanningId, setScanningId] = useState<string | null>(null)

  function handleAuthorize(domainName: string) {
    const id = domainName.replace(/\./g, '-')
    if (domains.some((d) => d.id === id)) {
      setShowAuthorize(false)
      navigate(`/dashboard/${id}`)
      return
    }
    const newDomain: Domain = {
      id,
      name: domainName,
      score: 0,
      riskLabel: 'Bajo',
      categories: { infraestructura: 0, identidad: 0, configuracion: 0, fugas: 0 },
      findings: [],
      history: [],
      lastScan: 'Sin escanear',
    }
    setDomains((prev) => [...prev, newDomain])
    setShowAuthorize(false)
    navigate(`/dashboard/${id}`)
  }

  function runScan(domainId: string) {
    setScanningId(domainId)
    window.setTimeout(() => {
      setDomains((prev) =>
        prev.map((d) => {
          if (d.id !== domainId) return d
          const jitter = Math.floor(Math.random() * 7) - 3
          const nextScore = Math.max(0, Math.min(100, d.score + jitter || Math.floor(Math.random() * 40)))
          const today = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
          return {
            ...d,
            score: nextScore,
            riskLabel: riskFromScore(nextScore),
            history: [...d.history, { date: today, score: nextScore }].slice(-6),
            lastScan: new Date().toLocaleString('es-MX'),
          }
        }),
      )
      setScanningId(null)
    }, 1400)
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#070c17] bg-grid">
      <div className="glow-blob pointer-events-none absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-teal-400/10 blur-3xl" />
      <aside className="relative z-10 flex w-72 shrink-0 flex-col border-r border-slate-800/80 bg-[#0d1524]/95 p-4 backdrop-blur">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-500/20">
            <ShieldCheck className="h-5 w-5 text-slate-900" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-white">Monitoreo OSINT</p>
            <p className="text-xs text-slate-500">Superficie de ataque</p>
          </div>
        </div>

        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Dominios</p>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {domains.map((domain) => (
            <NavLink
              key={domain.id}
              to={`/dashboard/${domain.id}`}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-400/15 to-transparent ring-1 ring-teal-400/40'
                    : 'hover:bg-slate-800/40'
                }`
              }
            >
              <p className="text-sm font-medium text-white">{domain.name}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                <span>Score {domain.score}</span>
                <RiskBadge risk={domain.riskLabel} />
              </div>
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => setShowAuthorize(true)}
          className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 py-2.5 text-sm text-slate-300 transition hover:border-teal-400 hover:bg-teal-400/5 hover:text-teal-300"
        >
          <Plus className="h-4 w-4" /> Autorizar dominio
        </button>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-800/80 bg-[#0d1524]/80 px-6 py-4 backdrop-blur">
          <div>
            <h1 className="font-display text-lg font-bold text-white">Monitoreo OSINT</h1>
            <p className="text-sm text-slate-400">Superficie de ataque y exposición en tiempo real</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-300 sm:inline">{userEmail}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" /> Salir
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet context={{ domains, runScan, scanningId } satisfies DashboardContext} />
        </main>
      </div>

      {showAuthorize && (
        <AuthorizeDomainModal onClose={() => setShowAuthorize(false)} onAuthorize={handleAuthorize} />
      )}
    </div>
  )
}

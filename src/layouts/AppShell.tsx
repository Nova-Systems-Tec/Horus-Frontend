import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, FileText, LayoutDashboard, LogOut, Plus, ShieldCheck } from 'lucide-react'
import { ROLE_LABELS, useAuth, type Role } from '../auth/AuthContext'
import { AuthorizeDomainModal } from '../components/AuthorizeDomainModal'
import { RiskBadge } from '../components/Badges'
import { CATEGORY_LABELS, type CategoryKey, type Domain } from '../data/mockData'
import { api } from '../api'

export interface ModuleConfig {
  key: CategoryKey
  visible: boolean
}

export interface DashboardContext {
  domains: Domain[]
  runScan: (domainId: string) => Promise<void>
  scanningId: string | null
  moduleConfig: ModuleConfig[]
  role: Role | null
  canScan: boolean
  canAuthorizeDomain: boolean
  openAuthorizeModal: () => void
}

type SectionKey = 'dashboards' | 'dataCollection' | 'administration'

const DATA_COLLECTION_MODULES = [
  'crt.sh / amass',
  'DNS público / WHOIS-RDAP',
  'httpx / Wappalyzer',
  'theHarvester / HIBP',
  'APIs de nube (S3 / Azure / GCS)',
]

export function AppShell() {
  const { userEmail, role, logout } = useAuth()
  const navigate = useNavigate()
  const [domains, setDomains] = useState<Domain[]>([])
  const [loadError, setLoadError] = useState('')
  const [showAuthorize, setShowAuthorize] = useState(false)
  const [scanningId, setScanningId] = useState<string | null>(null)
  const [moduleConfig, setModuleConfig] = useState<ModuleConfig[]>(
    (Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((key) => ({ key, visible: true })),
  )
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    dashboards: true,
    dataCollection: false,
    administration: false,
  })

  // viewer: read-only · user: normal access · editor/admin: can manage domains and module layout
  const canScan = role !== 'viewer'
  const canAuthorizeDomain = role === 'admin' || role === 'editor'
  const canManageModules = role === 'admin' || role === 'editor'
  const canAccessReports = role === 'admin' || role === 'editor'
  const canAccessUsers = role === 'admin'

  function toggleSection(key: SectionKey) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function toggleModuleVisible(key: CategoryKey) {
    if (!canManageModules) return
    setModuleConfig((prev) => prev.map((m) => (m.key === key ? { ...m, visible: !m.visible } : m)))
  }

  function moveModule(key: CategoryKey, direction: -1 | 1) {
    if (!canManageModules) return
    setModuleConfig((prev) => {
      const index = prev.findIndex((m) => m.key === key)
      const nextIndex = index + direction
      if (index < 0 || nextIndex < 0 || nextIndex >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
      return next
    })
  }

  async function reloadDomains() {
    try {
      setDomains(await api.listDomains())
      setLoadError('')
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'No se pudo cargar la información.')
    }
  }

  useEffect(() => {
    void reloadDomains()
  }, [])

  const alertsCount = domains.flatMap((d) => d.findings).filter((f) => f.severity === 'Alta').length

  async function handleAuthorize(domainName: string) {
    if (!canAuthorizeDomain) return
    try {
      const created = await api.authorizeDomain(domainName)
      await reloadDomains()
      setShowAuthorize(false)
      navigate(`/dashboard/${created.id}`)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'No se pudo autorizar el dominio.')
      setShowAuthorize(false)
    }
  }

  async function runScan(domainId: string) {
    if (!canScan) return
    setScanningId(domainId)
    try {
      const { scanId } = await api.startScan(domainId)
      // El collector puede tardar varios minutos: se consulta el estado cada 3 s.
      for (;;) {
        await new Promise((r) => window.setTimeout(r, 3000))
        const { status } = await api.scanStatus(scanId)
        if (status === 'completado') break
        if (status === 'fallido') throw new Error('El escaneo falló. Revisa el worker del collector.')
      }
      await reloadDomains()
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Error al escanear.')
    } finally {
      setScanningId(null)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-[#0a0f1a]">
      <aside className="flex w-72 shrink-0 flex-col border-r border-slate-800 bg-[#0e1526] p-4">
        <Link to="/dashboard" className="mb-6 flex items-center gap-2.5 px-2 transition hover:opacity-90">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 ring-1 ring-teal-500/30">
            <ShieldCheck className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-white">Horus Monitoring</p>
            <p className="text-xs text-slate-500">Superficie de ataque</p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30'
                  : 'text-slate-300 hover:bg-slate-800/40 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4 text-teal-400" />
              <span>Home</span>
            </span>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-400">
              {domains.length}
            </span>
          </NavLink>

          <div>
            <button
              onClick={() => toggleSection('dashboards')}
              className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800/40"
            >
              <span>Dashboards</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.dashboards ? '' : '-rotate-90'}`} />
            </button>
            {openSections.dashboards && (
              <div className="mt-1 space-y-1 pl-1">
                {domains.map((domain) => (
                  <NavLink
                    key={domain.id}
                    to={`/dashboard/${domain.id}`}
                    className={({ isActive }) =>
                      `block rounded-lg border-l-2 px-3 py-2.5 transition-colors ${
                        isActive ? 'border-teal-400 bg-slate-800/60' : 'border-transparent hover:bg-slate-800/40'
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
                {canAuthorizeDomain && (
                  <button
                    onClick={() => setShowAuthorize(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 py-2 text-sm text-slate-300 transition hover:border-teal-500/50 hover:text-teal-300"
                  >
                    <Plus className="h-4 w-4" /> Autorizar dominio
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => toggleSection('dataCollection')}
              className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800/40"
            >
              <span>Data collection</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.dataCollection ? '' : '-rotate-90'}`} />
            </button>
            {openSections.dataCollection && (
              <div className="mt-1 space-y-1.5 px-2 pb-2">
                {DATA_COLLECTION_MODULES.map((module) => (
                  <div key={module} className="flex items-center justify-between text-xs text-slate-400">
                    <span>{module}</span>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      Activo
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to="/dashboard/alerts"
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold transition-colors ${
                isActive ? 'bg-slate-800/60 text-white' : 'text-slate-300 hover:bg-slate-800/40'
              }`
            }
          >
            <span>Alerts</span>
            {alertsCount > 0 && (
              <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                {alertsCount}
              </span>
            )}
          </NavLink>

          {canAccessReports && (
            <NavLink
              to="/dashboard/reports"
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-slate-800/60 text-white' : 'text-slate-300 hover:bg-slate-800/40'
                }`
              }
            >
              <FileText className="h-4 w-4" />
              <span>Reportes</span>
            </NavLink>
          )}

          {canAccessUsers && (
            <NavLink
              to="/dashboard/users"
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-slate-800/60 text-white' : 'text-slate-300 hover:bg-slate-800/40'
                }`
              }
            >
              <span>Users & Groups</span>
            </NavLink>
          )}

          {canManageModules && (
            <div>
              <button
                onClick={() => toggleSection('administration')}
                className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800/40"
              >
                <span>Administration</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openSections.administration ? '' : '-rotate-90'}`}
                />
              </button>
              {openSections.administration && (
                <div className="mt-1 space-y-1.5 px-2 pb-2">
                  <p className="mb-1 text-[11px] text-slate-500">
                    Acomoda los módulos visibles para el usuario estándar.
                  </p>
                  {moduleConfig.map((module, index) => (
                    <div key={module.key} className="flex items-center justify-between gap-2 text-xs text-slate-300">
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={module.visible}
                          onChange={() => toggleModuleVisible(module.key)}
                          className="h-3.5 w-3.5 accent-teal-500"
                        />
                        {CATEGORY_LABELS[module.key]}
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveModule(module.key, -1)}
                          disabled={index === 0}
                          className="rounded border border-slate-700 p-0.5 text-slate-400 transition hover:text-white disabled:opacity-30"
                          aria-label={`Subir ${CATEGORY_LABELS[module.key]}`}
                        >
                          <ChevronUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveModule(module.key, 1)}
                          disabled={index === moduleConfig.length - 1}
                          className="rounded border border-slate-700 p-0.5 text-slate-400 transition hover:text-white disabled:opacity-30"
                          aria-label={`Bajar ${CATEGORY_LABELS[module.key]}`}
                        >
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-800 bg-[#0e1526] px-6 py-4">
          <div>
            <h1 className="font-display text-lg font-semibold text-white">Horus Monitoring</h1>
            <p className="text-sm text-slate-400">Superficie de ataque y exposición en tiempo real</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm text-slate-300">{userEmail}</span>
              {role && (
                <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  {ROLE_LABELS[role]}
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" /> Salir
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {loadError && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
              {loadError}
            </div>
          )}
          <Outlet
            context={
              {
                domains,
                runScan,
                scanningId,
                moduleConfig,
                role,
                canScan,
                canAuthorizeDomain,
                openAuthorizeModal: () => setShowAuthorize(true),
              } satisfies DashboardContext
            }
          />
        </main>
      </div>

      {showAuthorize && (
        <AuthorizeDomainModal onClose={() => setShowAuthorize(false)} onAuthorize={handleAuthorize} />
      )}
    </div>
  )
}

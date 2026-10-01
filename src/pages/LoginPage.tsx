import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { KeyRound, Lock, ShieldCheck, User } from 'lucide-react'
import { DEMO_EMAIL, DEMO_PASSWORD, useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (login(email, password)) {
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(redirectTo, { replace: true })
    } else {
      setError('Usuario o contraseña incorrectos.')
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070c17] px-4 bg-grid">
      <div className="glow-blob pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
      <div
        className="glow-blob pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl"
        style={{ animationDelay: '3s' }}
      />

      <div className="relative w-full max-w-sm">
        <div className="mb-5 flex justify-center">
          <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
            Reto ITESM · IKUSI
          </span>
        </div>

        <div className="relative rounded-2xl bg-gradient-to-b from-teal-400/40 via-slate-800/0 to-slate-800/0 p-[1px] shadow-2xl shadow-black/50">
          <div className="rounded-2xl border border-slate-800/80 bg-[#0d1524]/90 p-8 backdrop-blur-xl">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-500/30">
                <ShieldCheck className="h-8 w-8 text-slate-900" />
              </div>
              <h1 className="font-display text-xl font-bold text-white">Monitoreo OSINT</h1>
              <p className="mt-1 text-sm text-slate-400">Ciberseguridad sobre la Superficie de Ataque</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1 block text-sm text-slate-300">
                  Usuario
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 transition focus-within:border-teal-400 focus-within:ring-1 focus-within:ring-teal-400/50">
                  <User className="h-4 w-4 shrink-0 text-slate-500" />
                  <input
                    id="email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin"
                    className="w-full bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none"
                    autoComplete="username"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="password" className="mb-1 block text-sm text-slate-300">
                  Contraseña
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 transition focus-within:border-teal-400 focus-within:ring-1 focus-within:ring-teal-400/50">
                  <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-teal-400 to-teal-500 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-teal-500/20 transition hover:scale-[1.01] hover:shadow-teal-500/40 active:scale-[0.99]"
              >
                Iniciar sesión
              </button>
            </form>

            <div className="mt-6 flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0b1220] p-3 text-xs text-slate-400">
              <KeyRound className="h-4 w-4 shrink-0 text-teal-400" />
              <p>
                Demo local — usuario <span className="font-semibold text-teal-300">{DEMO_EMAIL}</span> · contraseña{' '}
                <span className="font-semibold text-teal-300">{DEMO_PASSWORD}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

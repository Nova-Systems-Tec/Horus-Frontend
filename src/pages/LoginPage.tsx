import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [forgotMessage, setForgotMessage] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (await login(email, password)) {
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(redirectTo, { replace: true })
    } else {
      setError('Usuario o contraseña incorrectos.')
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      <div className="relative hidden w-1/2 flex-col overflow-hidden bg-gradient-to-br from-[#070c1a] via-[#0b1733] to-[#070c1a] p-10 text-white lg:flex">
        <div className="bg-dots absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />

        <div className="relative flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-6 flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
            <ShieldCheck className="h-4 w-4 text-teal-300" />
          </div>
          <div className="max-w-md">
            <h1 className="font-display text-3xl font-semibold leading-tight">
              De exposición a <span className="text-teal-300">protección</span> con confianza.
            </h1>
            <p className="mt-4 text-sm text-slate-300">
              Horus ayuda a los equipos de seguridad a vigilar su superficie de ataque, priorizar hallazgos OSINT y
              anticipar riesgos antes de que se conviertan en incidentes.
            </p>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col items-center justify-center bg-white px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
              <ShieldCheck className="h-5 w-5 text-teal-300" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900">Iniciar sesión en Horus by NovaSystems</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Correo electrónico
              </label>
              <input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                autoComplete="username"
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => setForgotMessage(true)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  ¿La olvidaste?
                </button>
              </div>
              <div className="flex items-center rounded-lg border border-slate-300 px-3 py-2.5 focus-within:border-slate-900">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="shrink-0 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {forgotMessage && (
                <p className="mt-1.5 text-xs text-slate-500">Contacta a tu administrador para restablecer tu contraseña.</p>
              )}
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Iniciar sesión
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

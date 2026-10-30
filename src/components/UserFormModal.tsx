import { useState, type FormEvent } from 'react'
import { Check, Eye, EyeOff, X } from 'lucide-react'
import { ROLE_LABELS, type Role } from '../auth/AuthContext'

export interface UserFormValues {
  email: string
  password: string
  role: Role
}

interface UserFormModalProps {
  title: string
  initialValues: UserFormValues
  /** En edición la contraseña es opcional (vacía = no cambiarla). */
  passwordOptional?: boolean
  passwordPlaceholder?: string
  /** Si es la cuenta propia: no se puede cambiar nombre ni rol. */
  lockIdentity?: boolean
  onClose: () => void
  onSubmit: (values: UserFormValues) => Promise<{ ok: true } | { ok: false; error: string }>
}

const ROLE_OPTIONS: Role[] = ['admin', 'editor', 'user', 'viewer']

export const PASSWORD_RULES: { label: string; test: (p: string) => boolean }[] = [
  { label: 'Mínimo 8 caracteres', test: (p) => p.length >= 8 },
  { label: 'Una mayúscula', test: (p) => /[A-Z]/.test(p) },
  { label: 'Una minúscula', test: (p) => /[a-z]/.test(p) },
  { label: 'Un número', test: (p) => /\d/.test(p) },
  { label: 'Un carácter especial (!@#$%...)', test: (p) => /[^A-Za-z0-9\s]/.test(p) },
  { label: 'Sin espacios, máximo 64', test: (p) => !/\s/.test(p) && p.length <= 64 },
]

export function isPasswordValid(password: string) {
  return PASSWORD_RULES.every((rule) => rule.test(password))
}

// Mismas reglas que la API: 3-50 caracteres, letras/números/espacios sueltos y . _ @ -
const USERNAME_RE = /^[\p{L}\p{N}_.@-]+(?: [\p{L}\p{N}_.@-]+)*$/u

export function usernameError(value: string): string {
  const name = value.trim()
  if (name.length === 0) return ''
  if (name.length < 3) return 'Mínimo 3 caracteres.'
  if (name.length > 50) return 'Máximo 50 caracteres.'
  if (!USERNAME_RE.test(name)) return 'Solo letras, números, espacios y . _ @ - (sin espacios dobles).'
  return ''
}

export function UserFormModal({
  title,
  initialValues,
  passwordOptional = false,
  passwordPlaceholder,
  lockIdentity = false,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const [email, setEmail] = useState(initialValues.email)
  const [password, setPassword] = useState(initialValues.password)
  const [role, setRole] = useState<Role>(initialValues.role)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const passwordRequired = !passwordOptional || password.length > 0
  const passwordOk = !passwordRequired || isPasswordValid(password)
  const nameError = usernameError(email)
  const canSubmit =
    email.trim().length > 0 && !nameError && passwordOk && (!passwordRequired || password.length > 0) && !saving

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setSaving(true)
    setError('')
    const result = await onSubmit({ email: email.trim(), password, role })
    if (!result.ok) {
      setError(result.error)
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0e1526] p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Usuario</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={lockIdentity}
              autoComplete="off"
              className="w-full rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none disabled:opacity-60"
              autoFocus={!lockIdentity}
            />
            {nameError ? (
              <p className="mt-1 text-[11px] text-red-400">{nameError}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">3 a 50 caracteres. Se permiten espacios.</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Contraseña</label>
            <div className="flex items-center rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 focus-within:border-teal-500/60">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={passwordPlaceholder ?? 'Contraseña'}
                autoComplete="new-password"
                className="w-full bg-transparent py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="shrink-0 text-slate-500 hover:text-slate-300"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordRequired && (
              <ul className="mt-2 grid grid-cols-1 gap-1">
                {PASSWORD_RULES.map((rule) => {
                  const ok = rule.test(password)
                  return (
                    <li
                      key={rule.label}
                      className={`flex items-center gap-1.5 text-[11px] ${ok ? 'text-emerald-400' : 'text-slate-500'}`}
                    >
                      {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                      {rule.label}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              disabled={lockIdentity}
              className="w-full rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 py-2 text-sm text-white focus:border-teal-500/60 focus:outline-none disabled:opacity-60"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            {lockIdentity && (
              <p className="mt-1 text-[11px] text-slate-500">
                No puedes cambiar tu propio usuario ni rol; solo tu contraseña.
              </p>
            )}
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-700 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 rounded-lg bg-teal-500 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

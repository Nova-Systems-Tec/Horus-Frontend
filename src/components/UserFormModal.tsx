import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { ROLE_LABELS, type Role } from '../auth/AuthContext'

export interface UserFormValues {
  email: string
  password: string
  role: Role
}

interface UserFormModalProps {
  title: string
  initialValues: UserFormValues
  passwordPlaceholder?: string
  onClose: () => void
  onSubmit: (values: UserFormValues) => { ok: true } | { ok: false; error: string }
}

const ROLE_OPTIONS: Role[] = ['admin', 'editor', 'user', 'viewer']

export function UserFormModal({ title, initialValues, passwordPlaceholder, onClose, onSubmit }: UserFormModalProps) {
  const [email, setEmail] = useState(initialValues.email)
  const [password, setPassword] = useState(initialValues.password)
  const [role, setRole] = useState<Role>(initialValues.role)
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const result = onSubmit({ email, password, role })
    if (!result.ok) {
      setError(result.error)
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
              className="w-full rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Contraseña</label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={passwordPlaceholder ?? 'Contraseña'}
              className="w-full rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 py-2 text-sm text-white focus:border-teal-500/60 focus:outline-none"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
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
              className="flex-1 rounded-lg bg-teal-500 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import { ROLE_LABELS, useAuth } from '../auth/AuthContext'
import { UserFormModal, type UserFormValues } from '../components/UserFormModal'
import { api, ApiError, type ApiUser } from '../api'

type ModalState = { mode: 'add' } | { mode: 'edit'; id: number } | null

function errorMessage(e: unknown) {
  return e instanceof ApiError || e instanceof Error ? e.message : 'Ocurrió un error inesperado.'
}

export function UsersPage() {
  const { role, userEmail } = useAuth()
  const [users, setUsers] = useState<ApiUser[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [modalState, setModalState] = useState<ModalState>(null)
  const [feedback, setFeedback] = useState('')

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await api.listUsers())
      setLoadError('')
    } catch (e) {
      setLoadError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (role === 'admin') void loadUsers()
  }, [role, loadUsers])

  if (role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  async function handleAdd(values: UserFormValues) {
    try {
      await api.createUser({ username: values.email, password: values.password, role: values.role })
      await loadUsers()
      setModalState(null)
      setFeedback(`Usuario "${values.email}" creado correctamente.`)
      return { ok: true as const }
    } catch (e) {
      return { ok: false as const, error: errorMessage(e) }
    }
  }

  async function handleEdit(user: ApiUser, values: UserFormValues) {
    try {
      await api.updateUser(user.id, {
        username: values.email,
        password: values.password || undefined,
        role: values.role,
      })
      await loadUsers()
      setModalState(null)
      setFeedback(`Usuario "${values.email}" actualizado correctamente.`)
      return { ok: true as const }
    } catch (e) {
      return { ok: false as const, error: errorMessage(e) }
    }
  }

  const editingUser = modalState?.mode === 'edit' ? users.find((u) => u.id === modalState.id) : undefined

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">Users & Groups</h2>
          <p className="text-sm text-slate-500">Gestiona las cuentas y roles de acceso al portal.</p>
        </div>
        <button
          onClick={() => {
            setFeedback('')
            setModalState({ mode: 'add' })
          }}
          className="flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
        >
          <Plus className="h-4 w-4" /> Añadir usuario
        </button>
      </div>

      {feedback && <p className="text-sm text-teal-400">{feedback}</p>}
      {loadError && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {loadError}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0e1526]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Usuario</th>
              <th className="px-4 py-3 font-medium">Rol</th>
              <th className="px-4 py-3 font-medium">Creado</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-slate-800/60 last:border-0">
                <td className="px-4 py-3 text-white">
                  {user.username}
                  {user.username === userEmail && <span className="ml-2 text-xs text-slate-500">(tú)</span>}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-slate-700 px-2 py-0.5 text-xs text-slate-300">
                    {ROLE_LABELS[user.role]}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(user.createdAt).toLocaleDateString('es-MX', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => {
                      setFeedback('')
                      setModalState({ mode: 'edit', id: user.id })
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                </td>
              </tr>
            ))}
            {!loading && users.length === 0 && !loadError && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                  No hay usuarios registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalState?.mode === 'add' && (
        <UserFormModal
          title="Añadir usuario"
          initialValues={{ email: '', password: '', role: 'user' }}
          onClose={() => setModalState(null)}
          onSubmit={handleAdd}
        />
      )}

      {modalState?.mode === 'edit' && editingUser && (
        <UserFormModal
          title={`Editar ${editingUser.username}`}
          initialValues={{ email: editingUser.username, password: '', role: editingUser.role }}
          passwordOptional
          passwordPlaceholder="Dejar en blanco para no cambiarla"
          lockIdentity={editingUser.username === userEmail}
          onClose={() => setModalState(null)}
          onSubmit={(values) => handleEdit(editingUser, values)}
        />
      )}
    </div>
  )
}

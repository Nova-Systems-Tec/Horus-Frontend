import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AlertTriangle, Pencil, Plus, Trash2, X } from 'lucide-react'
import { ROLE_LABELS, useAuth } from '../auth/AuthContext'
import { UserFormModal, type UserFormValues } from '../components/UserFormModal'
import { api, ApiError, type ApiUser } from '../api'

type ModalState =
  | { mode: 'add' }
  | { mode: 'edit'; id: number }
  | { mode: 'delete'; id: number }
  | null

function errorMessage(e: unknown) {
  return e instanceof ApiError || e instanceof Error ? e.message : 'Ocurrió un error inesperado.'
}

export function UsersPage() {
  const { role, userEmail } = useAuth()
  const [users, setUsers] = useState<ApiUser[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [modalState, setModalState] = useState<ModalState>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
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

  async function handleDelete(user: ApiUser) {
    setDeleting(true)
    setDeleteError('')
    try {
      await api.deleteUser(user.id)
      await loadUsers()
      setModalState(null)
      setFeedback(`Usuario "${user.username}" eliminado correctamente.`)
    } catch (e) {
      setDeleteError(errorMessage(e))
    } finally {
      setDeleting(false)
    }
  }

  const editingUser = modalState?.mode === 'edit' ? users.find((u) => u.id === modalState.id) : undefined
  const deletingUser = modalState?.mode === 'delete' ? users.find((u) => u.id === modalState.id) : undefined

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
            {users.map((user) => {
              const isSelf = user.username.toLowerCase() === (userEmail ?? '').toLowerCase()
              return (
                <tr key={user.id} className="border-b border-slate-800/60 last:border-0">
                  <td className="px-4 py-3 text-white">
                    {user.username}
                    {isSelf && <span className="ml-2 text-xs text-slate-500">(tú)</span>}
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
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => {
                          setFeedback('')
                          setModalState({ mode: 'edit', id: user.id })
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Editar
                      </button>
                      <button
                        onClick={() => {
                          setFeedback('')
                          setDeleteError('')
                          setModalState({ mode: 'delete', id: user.id })
                        }}
                        disabled={isSelf}
                        title={isSelf ? 'No puedes eliminar tu propia cuenta' : `Eliminar a ${user.username}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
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
          lockIdentity={editingUser.username.toLowerCase() === (userEmail ?? '').toLowerCase()}
          onClose={() => setModalState(null)}
          onSubmit={(values) => handleEdit(editingUser, values)}
        />
      )}

      {modalState?.mode === 'delete' && deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0e1526] p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/15">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                </div>
                <h2 className="text-base font-semibold text-white">Eliminar usuario</h2>
              </div>
              <button
                onClick={() => setModalState(null)}
                className="text-slate-400 hover:text-white"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300">
              ¿Seguro que deseas eliminar al usuario{' '}
              <strong className="text-white">{deletingUser.username}</strong> (
              {ROLE_LABELS[deletingUser.role]})?
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              Se eliminará permanentemente de la base de datos y ya no podrá iniciar sesión.
            </p>

            {deleteError && <p className="mt-3 text-sm text-red-400">{deleteError}</p>}

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setModalState(null)}
                disabled={deleting}
                className="flex-1 rounded-lg border border-slate-700 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(deletingUser)}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-50"
              >
                {deleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

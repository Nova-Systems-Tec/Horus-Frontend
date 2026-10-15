import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import { ROLE_LABELS, useAuth } from '../auth/AuthContext'
import { UserFormModal, type UserFormValues } from '../components/UserFormModal'

type ModalState = { mode: 'add' } | { mode: 'edit'; email: string } | null

export function UsersPage() {
  const { role, userEmail, accounts, addAccount, updateAccount } = useAuth()
  const [modalState, setModalState] = useState<ModalState>(null)
  const [feedback, setFeedback] = useState('')

  if (role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  function handleAdd(values: UserFormValues) {
    const result = addAccount(values)
    if (result.ok) {
      setModalState(null)
      setFeedback(`Usuario "${values.email}" creado correctamente.`)
    }
    return result
  }

  function handleEdit(originalEmail: string, values: UserFormValues) {
    const result = updateAccount(originalEmail, {
      email: values.email,
      password: values.password || undefined,
      role: values.role,
    })
    if (result.ok) {
      setModalState(null)
      setFeedback(`Usuario "${values.email}" actualizado correctamente.`)
    }
    return result
  }

  const editingAccount = modalState?.mode === 'edit' ? accounts.find((a) => a.email === modalState.email) : undefined

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">Users & Groups</h2>
          <p className="text-sm text-slate-500">Gestiona las cuentas y roles de acceso al portal.</p>
        </div>
        <button
          onClick={() => setModalState({ mode: 'add' })}
          className="flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
        >
          <Plus className="h-4 w-4" /> Añadir usuario
        </button>
      </div>

      {feedback && <p className="text-sm text-teal-400">{feedback}</p>}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0e1526]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Usuario</th>
              <th className="px-4 py-3 font-medium">Rol</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.email} className="border-b border-slate-800/60 last:border-0">
                <td className="px-4 py-3 text-white">
                  {account.email}
                  {account.email === userEmail && <span className="ml-2 text-xs text-slate-500">(tú)</span>}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-slate-700 px-2 py-0.5 text-xs text-slate-300">
                    {ROLE_LABELS[account.role]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setModalState({ mode: 'edit', email: account.email })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                </td>
              </tr>
            ))}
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

      {modalState?.mode === 'edit' && editingAccount && (
        <UserFormModal
          title={`Editar ${editingAccount.email}`}
          initialValues={{ email: editingAccount.email, password: '', role: editingAccount.role }}
          passwordPlaceholder="Dejar en blanco para no cambiarla"
          onClose={() => setModalState(null)}
          onSubmit={(values) => handleEdit(editingAccount.email, values)}
        />
      )}
    </div>
  )
}

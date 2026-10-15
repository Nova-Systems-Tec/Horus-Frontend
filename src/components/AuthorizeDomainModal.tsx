import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

interface AuthorizeDomainModalProps {
  onClose: () => void
  onAuthorize: (domain: string) => void
}

export function AuthorizeDomainModal({ onClose, onAuthorize }: AuthorizeDomainModalProps) {
  const [domain, setDomain] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const clean = domain.trim().toLowerCase()
    const domainPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/
    if (!domainPattern.test(clean)) {
      setError('Ingresa un dominio válido, por ejemplo: midominio.com')
      return
    }
    onAuthorize(clean)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0e1526] p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Autorizar dominio</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-4 text-sm text-slate-400">
          Solo se escanean dominios previamente autorizados por tu organización.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="ejemplo.com"
            className="w-full rounded-lg border border-slate-700 bg-[#0a0f1a] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
            autoFocus
          />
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
              Autorizar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

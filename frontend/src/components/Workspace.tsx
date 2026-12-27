import { useEffect, useRef, useState, type ReactNode } from 'react'
import { label, type BillStatus } from '../api/bills'

export function PageHeading({ eyebrow, title, description, action }: {
  eyebrow: string; title: string; description: string; action?: ReactNode
}) {
  return <div className="workspace-heading">
    <div><div className="eyebrow muted">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
    {action}
  </div>
}

export function StatusBadge({ status }: { status: BillStatus | 'completed' | 'pending' }) {
  return <span className={'badge badge-' + status}><span />{label(status)}</span>
}

export function ResourceState({ loading, error, retry }: { loading: boolean; error: string | null; retry: () => void }) {
  if (loading) return <div className="notice" role="status">Loading workspace data…</div>
  if (error) return <div className="notice error" role="alert">{error} <button className="secondary" onClick={retry}>Retry</button></div>
  return null
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon" aria-hidden="true">▤</div>
    <h3>{title}</h3><p>{description}</p>{action}
  </div>
}

export function ConfirmDialog({ title, description, onCancel, onConfirm }: {
  title: string; description: string; onCancel: () => void; onConfirm: () => Promise<void>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  async function confirm() {
    setBusy(true)
    setError(null)
    try { await onConfirm(); onCancel() }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to delete.'); setBusy(false) }
  }
  return <dialog ref={ref} className="confirm-dialog" onCancel={event => { event.preventDefault(); if (!busy) onCancel() }}>
    <h2>{title}</h2><p>{description}</p>
    {error && <p role="alert" className="field-error">{error}</p>}
    <div className="actions"><button className="secondary" onClick={onCancel} disabled={busy}>Cancel</button>
      <button className="danger" onClick={confirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button></div>
  </dialog>
}

export function Field({ label: text, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="field"><span>{text}</span>{children}{error && <small className="field-error" role="alert">{error}</small>}</label>
}

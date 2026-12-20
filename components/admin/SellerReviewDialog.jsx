import { useContext, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { patchData } from '@/lib/api-client'
import Button from '../common/Button'

const ACTIONS = {
  approved: { title: 'Approve seller', button: 'Approve', done: 'approved', note: false, text: 'They can list products and receive orders straight away.' },
  rejected: { title: 'Reject application', button: 'Reject', done: 'rejected', note: true, text: 'They keep a customer account. Tell them why so they can reapply.' },
  suspended: { title: 'Suspend seller', button: 'Suspend', done: 'suspended', note: true, text: 'Their dashboard locks until you reinstate them. Existing orders stay visible to you.' },
  pending: { title: 'Move back to review', button: 'Move to review', done: 'moved back to review', note: false, text: 'Their seller tools lock while you review them again.' },
}

// Confirms a seller status change; reject and suspend need a reason,
// which the seller sees on their status screen.
const SellerReviewDialog = ({ seller, action, onClose, onDone }) => {
  const { state, dispatch } = useContext(DataContext)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const meta = ACTIONS[action]

  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const open = Boolean(seller && meta)

  // Fresh reason for every new dialog.
  useEffect(() => setNote(''), [seller?._id, action])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  const submit = async (e) => {
    e.preventDefault()
    if (meta.note && !note.trim()) return
    setBusy(true)
    const res = await patchData(`admin/sellers/${seller._id}`, { status: action, note }, state.auth.token)
    setBusy(false)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    dispatch({ type: 'NOTIFY', payload: { success: `${seller.storeName || seller.name} ${meta.done}.` } })
    onDone(res.user)
  }

  return (
    <div className="fixed inset-0 z-[1200] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <form onSubmit={submit} className="relative w-full max-w-md rounded-t-3xl bg-[var(--nova-surface)] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-3xl sm:pb-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="review-title" className="text-lg font-bold text-[var(--nova-text)]">{meta.title}</h2>
            <p className="mt-0.5 text-sm font-semibold text-[var(--nova-primary)]">{seller.storeName || seller.name}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)]"><X size={18} /></button>
        </div>
        <p className="mt-3 text-sm text-[var(--nova-muted)]">{meta.text}</p>

        {meta.note && (
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--nova-text)]">Reason (shown to the seller)</span>
            <textarea
              required
              autoFocus
              rows={3}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] px-4 py-3 text-sm text-[var(--nova-text)] outline-none focus:border-[var(--nova-primary)]"
            />
          </label>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant={meta.note ? 'danger' : 'primary'} loading={busy} disabled={meta.note && !note.trim()}>{meta.button}</Button>
        </div>
      </form>
    </div>
  )
}

export default SellerReviewDialog

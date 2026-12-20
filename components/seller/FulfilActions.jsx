import { useContext, useState } from 'react'
import { PackageCheck, Truck, CheckCircle2, XCircle } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { patchData } from '@/lib/api-client'
import { nextStatuses } from '@/lib/orderStatus'
import Button from '../common/Button'

const LABELS = {
  packed: { text: 'Mark as packed', icon: PackageCheck },
  shipped: { text: 'Mark as shipped', icon: Truck },
  delivered: { text: 'Mark as delivered', icon: CheckCircle2 },
  cancelled: { text: 'Cancel order', icon: XCircle },
}

// The next step(s) for an order, with an optional note (e.g. the
// courier and tracking number when shipping). `role` is 'seller' or
// 'admin'; the API enforces the same rules.
const FulfilActions = ({ orderId, status, role = 'seller', onUpdated }) => {
  const { state, dispatch } = useContext(DataContext)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState('')

  const options = nextStatuses(status, role)
  if (options.length === 0) return null

  // Primary action is the very next step; skipping ahead is offered
  // as a secondary choice.
  const [primary, ...rest] = options.filter((s) => s !== 'cancelled')
  const canCancel = options.includes('cancelled')

  const update = async (next) => {
    if (next === 'cancelled' && !window.confirm('Cancel these items? Stock will be returned. Refund the customer in Razorpay.')) return
    setBusy(next)
    const res = await patchData(`order/status/${orderId}`, { status: next, note }, state.auth.token)
    setBusy('')
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    setNote('')
    dispatch({ type: 'NOTIFY', payload: { success: res.msg } })
    onUpdated?.(res.order)
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-[var(--nova-text)]">
          Note for the customer <span className="font-normal text-[var(--nova-muted)]">(optional)</span>
        </span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={200}
          placeholder={primary === 'shipped' ? 'e.g. Delhivery, tracking 1234567890' : 'e.g. Packed and ready for pickup'}
          className="h-11 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] px-4 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {primary && (() => {
          const { text, icon: Icon } = LABELS[primary]
          return (
            <Button onClick={() => update(primary)} loading={busy === primary} disabled={Boolean(busy)}>
              <Icon size={16} className="mr-2" /> {text}
            </Button>
          )
        })()}
        {rest.map((s) => (
          <Button key={s} variant="secondary" onClick={() => update(s)} loading={busy === s} disabled={Boolean(busy)}>
            {LABELS[s].text}
          </Button>
        ))}
        {canCancel && (
          <Button variant="ghost" onClick={() => update('cancelled')} loading={busy === 'cancelled'} disabled={Boolean(busy)} className="text-[var(--nova-danger)]">
            {LABELS.cancelled.text}
          </Button>
        )}
      </div>
    </div>
  )
}

export default FulfilActions

import { Check } from 'lucide-react'
import { ORDER_STEPS, STATUS_META } from '@/lib/orderStatus'

// Order progress: Placed -> Packed -> Shipped -> Delivered.
// Vertical on phones, horizontal from sm up. `dates` maps step -> date.
const Timeline = ({ status, dates = {} }) => {
  if (status === 'cancelled') {
    return (
      <p className="rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface-soft)] p-3 text-sm font-semibold text-[var(--nova-danger)]">
        This order was cancelled.
      </p>
    )
  }

  const current = ORDER_STEPS.indexOf(status)

  return (
    <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0">
      {ORDER_STEPS.map((step, index) => {
        const done = index <= current
        const date = dates[step]
        return (
          <li key={step} className="relative flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center">
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute -top-4 left-[15px] h-4 w-0.5 sm:left-auto sm:right-1/2 sm:top-[15px] sm:h-0.5 sm:w-full ${
                  done ? 'bg-[var(--nova-primary)]' : 'bg-[var(--nova-border)]'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                done
                  ? 'border-[var(--nova-primary)] bg-[var(--nova-primary)] text-white'
                  : 'border-[var(--nova-border)] bg-[var(--nova-surface)] text-[var(--nova-muted)]'
              }`}
            >
              {done ? <Check size={15} /> : index + 1}
            </span>
            <div className="sm:mt-2">
              <p className={`text-sm font-semibold ${done ? 'text-[var(--nova-text)]' : 'text-[var(--nova-muted)]'}`}>
                {STATUS_META[step].label}
              </p>
              {date && (
                <p className="text-xs text-[var(--nova-muted)]">
                  {new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default Timeline

import { formatPrice } from '@/lib/formatPrice'

// Small bar chart of daily revenue. Each bar has a text label for
// screen readers; hovering (or focusing) shows the exact figure.
const SalesChart = ({ data = [] }) => {
  const max = Math.max(...data.map((d) => d.revenue), 1)
  const total = data.reduce((sum, d) => sum + d.revenue, 0)
  const day = (iso, opts) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', opts)

  return (
    <div>
      <p className="text-2xl font-bold text-[var(--nova-text)]">{formatPrice(total)}</p>
      <p className="text-xs text-[var(--nova-muted)]">Last 14 days · {data.reduce((n, d) => n + d.orders, 0)} orders</p>
      <ol className="mt-5 flex h-40 items-end gap-1 sm:gap-1.5" aria-label="Revenue per day">
        {data.map((d) => (
          <li key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" tabIndex={0}>
            <span className="sr-only">{day(d.date, { day: 'numeric', month: 'short' })}: {formatPrice(d.revenue)}, {d.orders} orders</span>
            <span
              aria-hidden="true"
              className={`block w-full rounded-t-md transition-colors ${d.revenue ? 'bg-[var(--nova-primary)] group-hover:bg-[var(--nova-primary-hover)]' : 'bg-[var(--nova-border)]'}`}
              style={{ height: `${Math.max((d.revenue / max) * 100, 3)}%` }}
            />
            <span aria-hidden="true" className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--nova-border)] bg-[var(--nova-navy)] px-2 py-1 text-xs font-semibold text-white shadow-[var(--shadow-sm)] group-hover:block group-focus:block">
              {formatPrice(d.revenue)}
            </span>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="mt-2 flex justify-between text-[11px] text-[var(--nova-muted)]">
        <span>{data[0] && day(data[0].date, { day: 'numeric', month: 'short' })}</span>
        <span>Today</span>
      </div>
    </div>
  )
}

export default SalesChart

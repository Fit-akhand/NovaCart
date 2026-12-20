import Link from 'next/link'

// KPI tile for dashboards. Pass href to make the whole tile a link.
const StatCard = ({ label, value, hint, icon: Icon, href, tone = 'default' }) => {
  const toneClass = {
    default: 'text-[var(--nova-primary)] bg-[var(--nova-lavender-soft)]',
    success: 'text-[var(--nova-success)] bg-[color-mix(in_srgb,var(--nova-success)_12%,transparent)]',
    warning: 'text-[var(--nova-warning)] bg-[color-mix(in_srgb,var(--nova-warning)_14%,transparent)]',
    danger: 'text-[var(--nova-danger)] bg-[color-mix(in_srgb,var(--nova-danger)_12%,transparent)]',
  }[tone]

  const body = (
    <div className="flex h-full items-start justify-between gap-3 rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-4 transition-colors sm:p-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--nova-muted)]">
          {label}
        </p>
        <p className="mt-2 whitespace-nowrap text-lg font-bold leading-tight text-[var(--nova-text)] sm:text-xl">{value}</p>
        {hint && <p className="mt-1 text-xs text-[var(--nova-muted)]">{hint}</p>}
      </div>
      {Icon && (
        <span className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex ${toneClass}`}>
          <Icon size={19} />
        </span>
      )}
    </div>
  )

  return href ? (
    <Link href={href} className="block rounded-2xl hover:[&>div]:border-[var(--nova-violet-light)]">
      {body}
    </Link>
  ) : (
    body
  )
}

export default StatCard

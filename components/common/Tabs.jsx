// Segmented tabs that scroll sideways on small screens.
// tabs: [{ value, label, count? }]
const Tabs = ({ tabs, value, onChange, label = 'Sections', className = '' }) => (
  <div role="tablist" aria-label={label} className={`-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] ${className}`}>
    {tabs.map((tab) => {
      const active = tab.value === value
      return (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.value)}
          className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
            active
              ? 'border-[var(--nova-primary)] bg-[var(--nova-primary)] text-white'
              : 'border-[var(--nova-border)] bg-[var(--nova-surface)] text-[var(--nova-text)] hover:border-[var(--nova-violet-light)]'
          }`}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span className={`rounded-full px-1.5 text-xs ${active ? 'bg-white/20' : 'bg-[var(--nova-surface-soft)] text-[var(--nova-muted)]'}`}>
              {tab.count}
            </span>
          )}
        </button>
      )
    })}
  </div>
)

export default Tabs

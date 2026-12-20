import { Check } from 'lucide-react'

const idOf = (value) => (value && typeof value === 'object' ? value._id : value)

// Category + subcategory picker used in the desktop sidebar and the
// mobile filter sheet. onChange receives the next query values.
const CatalogFilters = ({ categories = [], category, subcategory, onChange }) => {
  const active = categories.filter((c) => c.isActive !== false)
  const roots = active.filter((c) => !c.parentCategory)
  const subs = category
    ? active.filter((c) => String(idOf(c.parentCategory)) === String(category))
    : []

  const option = (selected, label, onClick, extra) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
        selected
          ? 'bg-[var(--nova-lavender-soft)] font-semibold text-[var(--nova-primary)]'
          : 'text-[var(--nova-text)] hover:bg-[var(--nova-surface-soft)]'
      }`}
    >
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex shrink-0 items-center gap-2">
        {extra}
        {selected && <Check size={15} />}
      </span>
    </button>
  )

  const discountTag = (c) =>
    c.discountActive && c.discountPercent > 0 ? (
      <span className="text-[11px] font-bold text-[var(--nova-success)]">-{c.discountPercent}%</span>
    ) : null

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--nova-muted)]">Category</legend>
        <div className="space-y-0.5">
          {option(!category, 'All categories', () => onChange({ category: '', subcategory: '' }))}
          {roots.map((c) =>
            option(
              String(category) === String(c._id),
              c.name,
              () => onChange({ category: c._id, subcategory: '' }),
              discountTag(c)
            )
          )}
        </div>
      </fieldset>

      {subs.length > 0 && (
        <fieldset>
          <legend className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--nova-muted)]">Type</legend>
          <div className="space-y-0.5">
            {option(!subcategory, 'All types', () => onChange({ subcategory: '' }))}
            {subs.map((c) =>
              option(
                String(subcategory) === String(c._id),
                c.name,
                () => onChange({ subcategory: c._id }),
                discountTag(c)
              )
            )}
          </div>
        </fieldset>
      )}
    </div>
  )
}

export default CatalogFilters

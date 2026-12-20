import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

const SectionHeader = ({ id, title, subtitle, href, linkLabel = 'View all' }) => (
  <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
    <div className="min-w-0">
      <h2 id={id} className="text-lg font-bold text-[var(--nova-text)] sm:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-[var(--nova-muted)]">{subtitle}</p>}
    </div>
    {href && (
      <Link href={href} className="inline-flex shrink-0 items-center gap-0.5 text-sm font-semibold text-[var(--nova-primary)] hover:underline">
        {linkLabel} <ChevronRight size={16} />
      </Link>
    )}
  </div>
)

export default SectionHeader

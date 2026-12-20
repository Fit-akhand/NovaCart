import Link from 'next/link'
import StatusPage from '../../components/common/StatusPage'

const NotFound = () => (
  <StatusPage code="404" title="We can't find that page" text="The link may be old, or the page has moved. Try searching the store instead.">
    <Link href="/products" className="inline-flex h-11 items-center rounded-xl border border-[var(--nova-border)] px-5 text-sm font-semibold text-[var(--nova-text)] hover:bg-[var(--nova-surface-soft)]">Browse products</Link>
  </StatusPage>
)

export default NotFound

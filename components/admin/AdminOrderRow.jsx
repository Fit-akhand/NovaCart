import Link from 'next/link'
import { AlertTriangle, ChevronRight } from 'lucide-react'

import StatusBadge from '../common/StatusBadge'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, orderNumber } from '@/lib/orderStatus'

const AdminOrderRow = ({ order }) => (
  <Link
    href={`/admin/orders/${order._id}`}
    className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--nova-surface-soft)] sm:px-5"
  >
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-sm font-bold text-[var(--nova-text)]">{orderNumber(order)}</span>
        <StatusBadge status={order.status} />
        {order.needsReview && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--nova-danger)]"><AlertTriangle size={12} /> Review</span>
        )}
      </div>
      <p className="mt-1 truncate text-xs text-[var(--nova-muted)]">
        {order.user?.name || 'Deleted user'} · {formatDate(order.createdAt)}{order.items ? ` · ${order.items} ${order.items === 1 ? 'item' : 'items'}` : ''}
      </p>
    </div>
    <span className="shrink-0 text-sm font-semibold text-[var(--nova-text)]">{formatPrice(order.total)}</span>
    <ChevronRight size={17} className="shrink-0 text-[var(--nova-muted)] group-hover:text-[var(--nova-primary)]" />
  </Link>
)

export default AdminOrderRow

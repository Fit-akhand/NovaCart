import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import StatusBadge from '../common/StatusBadge'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, orderNumber } from '@/lib/orderStatus'

// One order in the seller's lists (seller's own items only).
const SellerOrderRow = ({ order }) => {
  const units = order.cart.reduce((n, item) => n + (Number(item.quantity) || 1), 0)
  return (
    <Link
      href={`/seller/orders/${order._id}`}
      className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--nova-surface-soft)] sm:px-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-bold text-[var(--nova-text)]">{orderNumber(order)}</span>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 truncate text-xs text-[var(--nova-muted)]">
          {order.user?.name || order.shippingAddress?.fullName} · {formatDate(order.createdAt)} · {units} {units === 1 ? 'unit' : 'units'}
        </p>
        <p className="mt-0.5 truncate text-xs text-[var(--nova-text)]">
          {order.cart[0]?.title}{order.cart.length > 1 ? ` + ${order.cart.length - 1} more` : ''}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold text-[var(--nova-text)]">{formatPrice(order.sellerTotal)}</span>
      <ChevronRight size={17} className="shrink-0 text-[var(--nova-muted)] group-hover:text-[var(--nova-primary)]" />
    </Link>
  )
}

export default SellerOrderRow

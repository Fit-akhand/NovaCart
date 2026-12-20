import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import StatusBadge from '../common/StatusBadge'
import { FALLBACK_IMAGE } from '../product/ProductCard'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, getOrderStatus, orderNumber } from '@/lib/orderStatus'

// One order in a list: number, date, status, item thumbnails, total.
const OrderCard = ({ order }) => {
  const items = Array.isArray(order.cart) ? order.cart : []
  const count = items.reduce((n, item) => n + (Number(item.quantity) || 1), 0)

  return (
    <Link
      href={`/account/orders/${order._id}`}
      className="group block rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-4 transition-colors hover:border-[var(--nova-violet-light)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-[var(--nova-text)]">Order {orderNumber(order)}</p>
          <p className="text-xs text-[var(--nova-muted)]">Placed {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={getOrderStatus(order)} />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex -space-x-3">
          {items.slice(0, 4).map((item, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${item._id}-${i}`}
              src={item.images?.[0]?.url || FALLBACK_IMAGE}
              alt=""
              className="h-12 w-12 rounded-xl border-2 border-[var(--nova-surface)] bg-[var(--nova-surface-soft)] object-cover"
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-[var(--nova-text)]">
            {items[0]?.title}
            {items.length > 1 && <span className="text-[var(--nova-muted)]"> + {items.length - 1} more</span>}
          </p>
          <p className="text-xs text-[var(--nova-muted)]">{count} {count === 1 ? 'item' : 'items'} · {formatPrice(order.total)}</p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-[var(--nova-muted)] group-hover:text-[var(--nova-primary)]" />
      </div>
    </Link>
  )
}

export default OrderCard

import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext } from 'react'
import { CreditCard, MapPin, ShoppingBag } from 'lucide-react'

import { DataContext } from '../../../../store/GlobalState'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, getItemStatus, getOrderStatus, orderNumber, stepDates } from '@/lib/orderStatus'
import AccountLayout from '../../../../components/account/AccountLayout'
import Card from '../../../../components/common/Card'
import StatusBadge from '../../../../components/common/StatusBadge'
import Timeline from '../../../../components/common/Timeline'
import EmptyState from '../../../../components/common/EmptyState'
import { FALLBACK_IMAGE } from '../../../../components/product/ProductCard'

const OrderDetail = () => {
  const router = useRouter()
  const { state } = useContext(DataContext)
  const { auth, orders } = state

  const order = (orders || []).find((o) => o._id === router.query.id)
  const isOwner = order && String(order.user?._id || order.user) === String(auth?.user?._id)

  if (!order) {
    return (
      <AccountLayout title="Order">
        <EmptyState
          title="Order not found"
          description="It may still be loading, or it belongs to another account."
          action={<Link href="/account/orders" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">Back to your orders</Link>}
        />
      </AccountLayout>
    )
  }

  const status = getOrderStatus(order)
  const items = Array.isArray(order.cart) ? order.cart : []
  const itemsTotal = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0)
  const address = order.shippingAddress || {}

  const mixed = new Set(items.map((item) => getItemStatus(item, order))).size > 1

  // Seller / NovaCart notes such as courier and tracking number.
  const updates = items
    .flatMap((item) => (item.statusHistory || []).filter((h) => h.note))
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    // One update covering several items is saved on each of them.
    .filter((h, i, all) => all.findIndex((x) => x.status === h.status && x.note === h.note) === i)

  return (
    <AccountLayout
      title={`Order ${orderNumber(order)}`}
      description={`Placed ${formatDate(order.createdAt, true)}`}
      actions={<StatusBadge status={status} className="text-sm" />}
    >
      <div className="space-y-5">
        <Card title="Order status">
          <Timeline status={status} dates={stepDates(items, order)} />
          {mixed && (
            <p className="mt-4 text-xs text-[var(--nova-muted)]">
              Items in this order come from more than one seller, so they may arrive separately.
            </p>
          )}
          {updates.length > 0 && (
            <ul className="mt-5 space-y-2 border-t border-[var(--nova-border)] pt-4">
              {updates.map((u, i) => (
                <li key={i} className="text-sm">
                  <span className="font-semibold capitalize text-[var(--nova-text)]">{u.status}</span>
                  <span className="text-[var(--nova-muted)]"> · {formatDate(u.at, true)}</span>
                  <p className="text-[var(--nova-text)]">{u.note}</p>
                </li>
              ))}
            </ul>
          )}
          {auth.user?.role === 'admin' && (
            <div className="mt-5 border-t border-[var(--nova-border)] pt-4">
              <Link href={`/admin/orders/${order._id}`} className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">Manage this order in admin</Link>
            </div>
          )}
        </Card>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card title={`Items (${items.length})`}>
            <ul className="-my-3 divide-y divide-[var(--nova-border)]">
              {items.map((item, i) => (
                <li key={`${item._id}-${i}`} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.images?.[0]?.url || FALLBACK_IMAGE} alt="" className="h-16 w-16 shrink-0 rounded-xl bg-[var(--nova-surface-soft)] object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item._id}`} className="line-clamp-2 text-sm font-semibold text-[var(--nova-text)] hover:text-[var(--nova-primary)]">
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[var(--nova-muted)]">Qty {item.quantity} × {formatPrice(item.price)}</p>
                    {mixed && <StatusBadge status={getItemStatus(item, order)} className="mt-1.5" />}
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-[var(--nova-text)]">
                    {formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 1))}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-5">
            <Card title="Payment">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-[var(--nova-muted)]">Items</dt><dd>{formatPrice(itemsTotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-[var(--nova-muted)]">Delivery</dt><dd className="text-[var(--nova-success)]">Free</dd></div>
                <div className="flex justify-between border-t border-[var(--nova-border)] pt-2 text-base font-bold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
              </dl>
              <p className="mt-4 flex items-center gap-2 text-xs text-[var(--nova-muted)]">
                <CreditCard size={14} />
                {order.paid ? `Paid${order.method ? ` via ${order.method}` : ''} on ${formatDate(order.dateOfPayment)}` : 'Payment pending'}
              </p>
              {(order.razorpayPaymentId || order.paymentId) && (
                <p className="mt-1 break-all text-xs text-[var(--nova-muted)]">Payment ID: {order.razorpayPaymentId || order.paymentId}</p>
              )}
            </Card>

            <Card title="Delivery address">
              <div className="flex gap-2 text-sm">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" />
                <address className="not-italic leading-6 text-[var(--nova-text)]">
                  <span className="font-semibold">{address.fullName || order.user?.name}</span><br />
                  {address.address}<br />
                  {[address.city, address.state, address.pincode].filter(Boolean).join(', ')}<br />
                  {address.phone && <span className="text-[var(--nova-muted)]">Phone {address.phone}</span>}
                </address>
              </div>
            </Card>

            {!isOwner && order.user?.email && (
              <Card title="Customer">
                <p className="text-sm text-[var(--nova-text)]">{order.user.name}</p>
                <p className="text-sm text-[var(--nova-muted)]">{order.user.email}</p>
              </Card>
            )}
          </div>
        </div>

        {isOwner && (
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--nova-primary)] hover:underline">
            <ShoppingBag size={16} /> Continue shopping
          </Link>
        )}
      </div>
    </AccountLayout>
  )
}

export default OrderDetail

import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { AlertTriangle, Mail, MapPin, Phone, User } from 'lucide-react'

import useApiData from '@/hooks/useApiData'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, getItemStatus, orderNumber, statusOfItems, stepDates } from '@/lib/orderStatus'
import AuthGuard from '../../../../components/common/AuthGuard'
import Card from '../../../../components/common/Card'
import Timeline from '../../../../components/common/Timeline'
import StatusBadge from '../../../../components/common/StatusBadge'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import FulfilActions from '../../../../components/seller/FulfilActions'
import { FALLBACK_IMAGE } from '../../../../components/product/ProductCard'

const AdminOrderDetail = () => {
  const router = useRouter()
  const { id } = router.query
  const { data, loading, error, setData } = useApiData(id ? `admin/orders/${id}` : null)
  const order = data?.order

  if (loading && !data) {
    return <div className="mx-auto max-w-5xl space-y-4 px-4 py-6 lg:px-8"><Skeleton className="h-10 w-60" /><Skeleton className="h-40 rounded-2xl" /><Skeleton className="h-60 rounded-2xl" /></div>
  }
  if (error || !order) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
        <EmptyState title="Order not found" description={error}
          action={<Link href="/admin/orders" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">Back to orders</Link>} />
      </div>
    )
  }

  // The status API returns the order without seller or customer
  // details; keep the ones we already have and take the new statuses.
  const onUpdated = (next) => {
    const cart = order.cart.map((item, i) => ({ ...item, ...next.cart[i], status: getItemStatus(next.cart[i], next), seller: item.seller }))
    setData({ order: { ...order, ...next, user: order.user, cart, status: statusOfItems(cart, next) } })
  }

  // Group items by seller so it is clear who ships what.
  const groups = order.cart.reduce((map, item) => {
    const key = item.seller?._id || 'novacart'
    if (!map.has(key)) map.set(key, { seller: item.seller, items: [] })
    map.get(key).items.push(item)
    return map
  }, new Map())

  const address = order.shippingAddress || {}
  const history = order.cart
    .flatMap((item) => (item.statusHistory || []).map((h) => ({ ...h, title: item.title })))
    .sort((a, b) => new Date(b.at) - new Date(a.at))

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>{`Order ${orderNumber(order)} | Admin | NovaCart`}</title></Head>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nova-text)]">Order {orderNumber(order)}</h1>
          <p className="mt-1 text-sm text-[var(--nova-muted)]">Placed {formatDate(order.createdAt, true)} · {formatPrice(order.total)}</p>
        </div>
        <StatusBadge status={order.status} className="text-sm" />
      </div>

      {order.needsReview && (
        <p role="alert" className="mt-4 flex gap-2 rounded-xl border border-[color-mix(in_srgb,var(--nova-danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--nova-danger)_8%,transparent)] p-4 text-sm text-[var(--nova-text)]">
          <AlertTriangle size={18} className="shrink-0 text-[var(--nova-danger)]" />
          Paid, but some stock ran out during payment. Check with the seller and cancel the missing items so stock and refunds stay correct.
        </p>
      )}

      <div className="mt-6 space-y-5">
        <Card title="Progress" description="Sellers update their own items. You can move the whole order forward or cancel it.">
          <Timeline status={order.status} dates={stepDates(order.cart, order)} />
          {order.status !== 'delivered' && order.status !== 'cancelled' && (
            <div className="mt-6 border-t border-[var(--nova-border)] pt-5">
              <FulfilActions orderId={order._id} status={order.status} role="admin" onUpdated={onUpdated} />
            </div>
          )}
        </Card>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            {[...groups.values()].map(({ seller, items }) => (
              <Card
                key={seller?._id || 'novacart'}
                title={seller?.name || 'NovaCart'}
                description={seller ? <a href={`mailto:${seller.email}`} className="hover:underline">{seller.email}</a> : 'Sold by NovaCart'}
                action={<StatusBadge status={statusOfItems(items, order)} />}
              >
                <ul className="-my-3 divide-y divide-[var(--nova-border)]">
                  {items.map((item, i) => (
                    <li key={`${item._id}-${i}`} className="flex items-center gap-3 py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.images?.[0]?.url || FALLBACK_IMAGE} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/products/${item._id}`} className="line-clamp-2 text-sm font-semibold text-[var(--nova-text)] hover:text-[var(--nova-primary)]">{item.title}</Link>
                        <p className="mt-0.5 text-xs text-[var(--nova-muted)]">Qty {item.quantity} × {formatPrice(item.price)}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>

          <div className="space-y-5">
            <Card title="Customer">
              <div className="space-y-2 text-sm text-[var(--nova-text)]">
                <p className="flex gap-2"><User size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" />
                  {order.user ? <Link href={`/admin/users/${order.user._id}`} className="font-semibold hover:underline">{order.user.name}</Link> : 'Deleted user'}
                </p>
                {order.user?.email && <p className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" /><a href={`mailto:${order.user.email}`} className="truncate hover:underline">{order.user.email}</a></p>}
                <p className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" />
                  <span>{address.fullName}<br />{address.address}<br />{[address.city, address.state, address.pincode].filter(Boolean).join(', ')}</span>
                </p>
                {address.phone && <p className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" /><a href={`tel:${address.phone}`} className="hover:underline">{address.phone}</a></p>}
              </div>
            </Card>

            <Card title="Payment">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-[var(--nova-muted)]">Method</dt><dd className="font-semibold">{order.method || 'Razorpay'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[var(--nova-muted)]">Paid on</dt><dd className="font-semibold">{formatDate(order.dateOfPayment || order.createdAt, true)}</dd></div>
                {order.razorpayPaymentId && <div className="flex justify-between gap-3"><dt className="text-[var(--nova-muted)]">Payment ID</dt><dd className="truncate font-mono text-xs">{order.razorpayPaymentId}</dd></div>}
                <div className="flex justify-between gap-3 border-t border-[var(--nova-border)] pt-2 font-bold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
              </dl>
              {order.cart.some((i) => i.status === 'cancelled') && (
                <p className="mt-3 text-xs text-[var(--nova-muted)]">Some items are cancelled. Refund them from the Razorpay dashboard.</p>
              )}
            </Card>

            {history.length > 0 && (
              <Card title="Activity">
                <ol className="space-y-3 text-sm">
                  {history.map((h, i) => (
                    <li key={i}>
                      <p className="font-semibold capitalize text-[var(--nova-text)]">{h.status} <span className="font-normal normal-case text-[var(--nova-muted)]">by {h.role === 'admin' ? 'admin' : 'seller'}</span></p>
                      <p className="text-xs text-[var(--nova-muted)]">{formatDate(h.at, true)} · {h.title}</p>
                      {h.note && <p className="mt-1 text-xs text-[var(--nova-text)]">“{h.note}”</p>}
                    </li>
                  ))}
                </ol>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminOrderDetail />
  </AuthGuard>
)

export default Page

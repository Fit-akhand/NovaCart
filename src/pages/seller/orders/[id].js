import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { MapPin, Phone, User } from 'lucide-react'

import useApiData from '@/hooks/useApiData'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, orderNumber, stepDates } from '@/lib/orderStatus'
import AuthGuard from '../../../../components/common/AuthGuard'
import Card from '../../../../components/common/Card'
import Timeline from '../../../../components/common/Timeline'
import StatusBadge from '../../../../components/common/StatusBadge'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import FulfilActions from '../../../../components/seller/FulfilActions'
import { FALLBACK_IMAGE } from '../../../../components/product/ProductCard'

const SellerOrderDetail = () => {
  const router = useRouter()
  const { id } = router.query
  const { data, loading, error, setData } = useApiData(id ? `seller/orders/${id}` : null)
  const order = data?.order

  if (loading && !data) {
    return <div className="mx-auto max-w-5xl space-y-4 px-4 py-6 lg:px-8"><Skeleton className="h-10 w-60" /><Skeleton className="h-40 rounded-2xl" /><Skeleton className="h-60 rounded-2xl" /></div>
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
        <EmptyState title="Order not found" description={error || 'It may not contain any of your products.'}
          action={<Link href="/seller/orders" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">Back to orders</Link>} />
      </div>
    )
  }

  const address = order.shippingAddress || {}
  const history = order.cart
    .flatMap((item) => (item.statusHistory || []).map((h) => ({ ...h, title: item.title })))
    .sort((a, b) => new Date(b.at) - new Date(a.at))

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>{`Order ${orderNumber(order)} | Seller | NovaCart`}</title></Head>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nova-text)]">Order {orderNumber(order)}</h1>
          <p className="mt-1 text-sm text-[var(--nova-muted)]">Placed {formatDate(order.createdAt, true)}</p>
        </div>
        <StatusBadge status={order.status} className="text-sm" />
      </div>

      <div className="mt-6 space-y-5">
        <Card title="Progress">
          <Timeline status={order.status} dates={stepDates(order.cart, order)} />
          {order.status !== 'delivered' && order.status !== 'cancelled' && (
            <div className="mt-6 border-t border-[var(--nova-border)] pt-5">
              <FulfilActions orderId={order._id} status={order.status} onUpdated={(next) => setData({ order: next })} />
            </div>
          )}
        </Card>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card title="Your items in this order">
            <ul className="-my-3 divide-y divide-[var(--nova-border)]">
              {order.cart.map((item, i) => (
                <li key={`${item._id}-${i}`} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.images?.[0]?.url || FALLBACK_IMAGE} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-[var(--nova-text)]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--nova-muted)]">Qty {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-[var(--nova-border)] pt-3 text-sm font-bold">
              <span>Your earnings</span><span>{formatPrice(order.sellerTotal)}</span>
            </div>
          </Card>

          <div className="space-y-5">
            <Card title="Ship to">
              <div className="space-y-2 text-sm text-[var(--nova-text)]">
                <p className="flex gap-2"><User size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" />{address.fullName || order.user?.name}</p>
                <p className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" />
                  <span>{address.address}<br />{[address.city, address.state, address.pincode].filter(Boolean).join(', ')}</span>
                </p>
                {address.phone && <p className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" /><a href={`tel:${address.phone}`} className="hover:underline">{address.phone}</a></p>}
              </div>
            </Card>

            {history.length > 0 && (
              <Card title="Activity">
                <ol className="space-y-3 text-sm">
                  {history.map((h, i) => (
                    <li key={i}>
                      <p className="font-semibold capitalize text-[var(--nova-text)]">{h.status}{h.role === 'admin' ? ' (by NovaCart)' : ''}</p>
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
  <AuthGuard roles={['seller']}>
    <SellerOrderDetail />
  </AuthGuard>
)

export default Page

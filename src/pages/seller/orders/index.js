import Head from 'next/head'
import { useRouter } from 'next/router'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import useApiData from '@/hooks/useApiData'
import AuthGuard from '../../../../components/common/AuthGuard'
import Tabs from '../../../../components/common/Tabs'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import ErrorState from '../../../../components/common/ErrorState'
import SellerOrderRow from '../../../../components/seller/SellerOrderRow'

const FILTERS = {
  'to-ship': { label: 'To ship', match: (s) => s === 'placed' || s === 'packed' },
  shipped: { label: 'Shipped', match: (s) => s === 'shipped' },
  delivered: { label: 'Delivered', match: (s) => s === 'delivered' },
  cancelled: { label: 'Cancelled', match: (s) => s === 'cancelled' },
  all: { label: 'All', match: () => true },
}

const SellerOrders = () => {
  const router = useRouter()
  const { data, loading, error, reload } = useApiData('seller/orders')
  const orders = data?.orders || []
  const [query, setQuery] = useState('')

  const tab = FILTERS[router.query.status] ? router.query.status : 'to-ship'
  const setTab = (value) =>
    router.replace({ pathname: '/seller/orders', query: value === 'to-ship' ? {} : { status: value } }, undefined, { shallow: true })

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((o) => {
      if (!FILTERS[tab].match(o.status)) return false
      if (!q) return true
      return [o._id, o.user?.name, o.shippingAddress?.fullName, ...o.cart.map((i) => i.title)]
        .some((v) => String(v || '').toLowerCase().includes(q))
    })
  }, [orders, tab, query])

  // Oldest first while there is work to do, newest first otherwise.
  const sorted = tab === 'to-ship' ? [...visible].reverse() : visible

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>Orders | Seller | NovaCart</title></Head>

      <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Orders</h1>
      <p className="mt-1 text-sm text-[var(--nova-muted)]">Pack and ship your items, then mark each step so the customer can follow along.</p>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs
          label="Order status"
          value={tab}
          onChange={setTab}
          tabs={Object.entries(FILTERS).map(([value, f]) => ({
            value,
            label: f.label,
            count: orders.filter((o) => f.match(o.status)).length,
          }))}
        />
        <label className="relative block xl:w-64 xl:shrink-0">
          <span className="sr-only">Search orders</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order, customer or product"
            className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]"
          />
        </label>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState description={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
        ) : sorted.length ? (
          <div className="divide-y divide-[var(--nova-border)] overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
            {sorted.map((order) => <SellerOrderRow key={order._id} order={order} />)}
          </div>
        ) : (
          <EmptyState
            title={tab === 'to-ship' ? 'All caught up' : 'No orders here'}
            description={tab === 'to-ship' ? 'New orders that need packing will show up here.' : 'Try another tab or search.'}
          />
        )}
      </div>
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['seller']}>
    <SellerOrders />
  </AuthGuard>
)

export default Page

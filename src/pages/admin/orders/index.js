import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

import useApiData from '@/hooks/useApiData'
import AuthGuard from '../../../../components/common/AuthGuard'
import Tabs from '../../../../components/common/Tabs'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import ErrorState from '../../../../components/common/ErrorState'
import AdminOrderRow from '../../../../components/admin/AdminOrderRow'

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'to-ship', label: 'To ship' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

// Filters, search and page live in the URL so the list survives a
// reload and the back button.
const AdminOrders = () => {
  const router = useRouter()
  const { status = 'all', q = '', page = '1' } = router.query
  const [text, setText] = useState(q)

  useEffect(() => setText(q), [q])

  const params = new URLSearchParams()
  if (status !== 'all') params.set('status', status)
  if (q) params.set('q', q)
  params.set('page', page)
  const { data, loading, error, reload } = useApiData(router.isReady ? `admin/orders?${params}` : null)

  const go = (next) => {
    const query = { ...router.query, ...next }
    Object.keys(query).forEach((k) => (!query[k] || (k === 'status' && query[k] === 'all') || (k === 'page' && query[k] === '1')) && delete query[k])
    router.push({ pathname: '/admin/orders', query }, undefined, { shallow: true })
  }

  const submit = (e) => {
    e.preventDefault()
    go({ q: text.trim(), page: '1' })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>Orders | Admin | NovaCart</title></Head>

      <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Orders</h1>
      <p className="mt-1 text-sm text-[var(--nova-muted)]">Every paid order on NovaCart. Sellers ship their own items; step in when something is stuck.</p>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs
          label="Order status"
          value={status}
          onChange={(value) => go({ status: value, page: '1' })}
          tabs={TABS.map((t) => ({ ...t, count: data?.counts?.[t.value] }))}
        />
        <form onSubmit={submit} role="search" className="relative xl:w-72 xl:shrink-0">
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input id="order-search" type="search" value={text} onChange={(e) => setText(e.target.value)}
            onBlur={() => text.trim() !== q && go({ q: text.trim(), page: '1' })}
            placeholder="Order number, customer or email"
            className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]" />
        </form>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState description={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div>
        ) : data?.orders.length ? (
          <>
            <div className={`divide-y divide-[var(--nova-border)] overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] transition-opacity ${loading ? 'opacity-60' : ''}`}>
              {data.orders.map((o) => <AdminOrderRow key={o._id} order={o} />)}
            </div>
            {data.pages > 1 && (
              <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">
                <button type="button" disabled={data.page <= 1} onClick={() => go({ page: String(data.page - 1) })}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--nova-border)] px-3 font-semibold text-[var(--nova-text)] disabled:opacity-40">
                  <ChevronLeft size={16} /> Newer
                </button>
                <span className="text-[var(--nova-muted)]">Page {data.page} of {data.pages} · {data.total} orders</span>
                <button type="button" disabled={data.page >= data.pages} onClick={() => go({ page: String(data.page + 1) })}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--nova-border)] px-3 font-semibold text-[var(--nova-text)] disabled:opacity-40">
                  Older <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        ) : (
          <EmptyState title="No orders found" description={q ? `Nothing matches “${q}”.` : 'Try another tab.'} />
        )}
      </div>
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminOrders />
  </AuthGuard>
)

export default Page

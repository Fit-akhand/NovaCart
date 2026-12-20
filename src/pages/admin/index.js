import Head from 'next/head'
import Link from 'next/link'
import { useContext } from 'react'
import { ChevronRight, IndianRupee, ShoppingBag, Store, Users } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import useApiData from '@/hooks/useApiData'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate } from '@/lib/orderStatus'
import AuthGuard from '../../../components/common/AuthGuard'
import StatCard from '../../../components/common/StatCard'
import Card from '../../../components/common/Card'
import Skeleton from '../../../components/common/Skeleton'
import ErrorState from '../../../components/common/ErrorState'
import SalesChart from '../../../components/admin/SalesChart'
import AdminOrderRow from '../../../components/admin/AdminOrderRow'

// One line in the "Needs attention" list.
const Todo = ({ href, count, label, hint, tone = 'warning' }) => (
  <li>
    <Link href={href} className="group flex items-center gap-3 py-3 hover:opacity-80">
      <span className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-bold ${
        tone === 'danger'
          ? 'bg-[color-mix(in_srgb,var(--nova-danger)_12%,transparent)] text-[var(--nova-danger)]'
          : 'bg-[color-mix(in_srgb,var(--nova-warning)_14%,transparent)] text-[var(--nova-warning)]'
      }`}>{count}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--nova-text)]">{label}</span>
        <span className="block text-xs text-[var(--nova-muted)]">{hint}</span>
      </span>
      <ChevronRight size={16} className="text-[var(--nova-muted)] group-hover:text-[var(--nova-primary)]" />
    </Link>
  </li>
)

const AdminDashboard = () => {
  const { state } = useContext(DataContext)
  const { data, loading, error, reload } = useApiData('admin/dashboard')
  const s = data?.stats
  const firstName = (state.auth?.user?.name || '').split(' ')[0]

  const todos = s
    ? [
        s.pendingSellers > 0 && { href: '/admin/sellers', count: s.pendingSellers, label: 'Seller applications', hint: 'Waiting for your review' },
        s.stuck > 0 && { href: '/admin/orders', count: s.stuck, label: 'Orders not shipped in 3+ days', hint: 'Check with the seller or step in', tone: 'danger' },
        s.needsReview > 0 && { href: '/admin/orders', count: s.needsReview, label: 'Paid orders flagged for review', hint: 'Stock ran out during payment', tone: 'danger' },
        s.outOfStock > 0 && { href: '/admin/products', count: s.outOfStock, label: 'Products out of stock', hint: 'Hidden from buyers until restocked' },
      ].filter(Boolean)
    : []

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <Head><title>Admin dashboard | NovaCart</title></Head>

      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--nova-primary)]">Super admin</p>
      <h1 className="mt-1 text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Good to see you, {firstName}</h1>
      <p className="mt-1 text-sm text-[var(--nova-muted)]">Here&apos;s how NovaCart is doing today.</p>

      {error && <ErrorState description={error} onRetry={reload} />}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading && !data
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[104px] rounded-2xl" />)
          : s && (
              <>
                <StatCard label="Revenue" value={formatPrice(s.revenue)} hint={`${formatPrice(s.revenue30)} in 30 days`} icon={IndianRupee} tone="success" />
                <StatCard label="Orders" value={s.orders} hint={`${s.toShip} waiting to ship`} icon={ShoppingBag} href="/admin/orders" tone={s.stuck ? 'warning' : 'default'} />
                <StatCard label="Sellers" value={s.sellers} hint={s.pendingSellers ? `${s.pendingSellers} to review` : 'All reviewed'} icon={Store} href="/admin/sellers" tone={s.pendingSellers ? 'warning' : 'default'} />
                <StatCard label="Customers" value={s.customers} hint={`${s.products} products listed`} icon={Users} href="/admin/users" />
              </>
            )}
      </div>

      {data && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
          <Card title="Sales">
            <SalesChart data={data.chart} />
          </Card>

          <Card title="Needs attention">
            {todos.length ? (
              <ul className="-my-3 divide-y divide-[var(--nova-border)]">
                {todos.map((t) => <Todo key={t.label} {...t} />)}
              </ul>
            ) : (
              <p className="text-sm text-[var(--nova-muted)]">Nothing needs you right now.</p>
            )}
          </Card>

          <section className="overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
            <header className="flex items-center justify-between gap-3 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[var(--nova-text)]">Latest orders</h2>
              <Link href="/admin/orders" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">All orders</Link>
            </header>
            {data.recentOrders.length ? (
              <div className="divide-y divide-[var(--nova-border)] border-t border-[var(--nova-border)]">
                {data.recentOrders.map((o) => <AdminOrderRow key={o._id} order={o} />)}
              </div>
            ) : (
              <p className="border-t border-[var(--nova-border)] p-5 text-sm text-[var(--nova-muted)]">No orders yet.</p>
            )}
          </section>

          <Card
            title="Seller applications"
            action={<Link href="/admin/sellers" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">All sellers</Link>}
          >
            {data.pendingSellers.length ? (
              <ul className="-my-2 divide-y divide-[var(--nova-border)]">
                {data.pendingSellers.map((p) => (
                  <li key={p._id}>
                    <Link href="/admin/sellers" className="flex items-center gap-3 py-2.5 hover:opacity-80">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]"><Store size={16} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[var(--nova-text)]">{p.storeName || p.name}</span>
                        <span className="block truncate text-xs text-[var(--nova-muted)]">{p.name} · applied {formatDate(p.createdAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--nova-muted)]">No applications waiting.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminDashboard />
  </AuthGuard>
)

export default Page

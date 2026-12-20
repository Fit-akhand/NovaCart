import Head from 'next/head'
import Link from 'next/link'
import { useContext } from 'react'
import { AlertTriangle, IndianRupee, Package, PackagePlus, ShoppingBag, Truck } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import useApiData from '@/hooks/useApiData'
import { formatPrice } from '@/lib/formatPrice'
import AuthGuard from '../../../components/common/AuthGuard'
import StatCard from '../../../components/common/StatCard'
import Card from '../../../components/common/Card'
import Skeleton from '../../../components/common/Skeleton'
import EmptyState from '../../../components/common/EmptyState'
import ErrorState from '../../../components/common/ErrorState'
import SellerOrderRow from '../../../components/seller/SellerOrderRow'
import { FALLBACK_IMAGE } from '../../../components/product/ProductCard'

const SellerDashboard = () => {
  const { state } = useContext(DataContext)
  const user = state.auth?.user
  const { data, loading, error, reload } = useApiData('seller/dashboard')
  const stats = data?.stats

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <Head><title>Seller dashboard | NovaCart</title></Head>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--nova-primary)]">{user?.storeName || 'Your store'}</p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Welcome back, {(user?.name || '').split(' ')[0]}</h1>
        </div>
        <Link href="/seller/products/new" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">
          <PackagePlus size={17} /> Add product
        </Link>
      </div>

      {error && <ErrorState description={error} onRetry={reload} />}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading && !data
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[104px] rounded-2xl" />)
          : stats && (
              <>
                <StatCard label="To ship" value={stats.toShip} hint="Placed or packed" icon={ShoppingBag} tone={stats.toShip ? 'warning' : 'default'} href="/seller/orders" />
                <StatCard label="In transit" value={stats.inTransit} icon={Truck} href="/seller/orders?status=shipped" />
                <StatCard label="Sales" value={formatPrice(stats.revenue)} hint={`${formatPrice(stats.revenue30)} in 30 days`} icon={IndianRupee} tone="success" />
                <StatCard label="Products" value={stats.products} hint={stats.outOfStock ? `${stats.outOfStock} out of stock` : `${stats.unitsSold} units sold`} icon={Package} href="/seller/products" tone={stats.outOfStock ? 'danger' : 'default'} />
              </>
            )}
      </div>

      {data && stats.products === 0 ? (
        <EmptyState
          className="mt-6"
          title="List your first product"
          description="Products you add go live in the store straight away."
          action={<Link href="/seller/products/new" className="inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white">Add product</Link>}
        />
      ) : data && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
          <section className="overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
            <header className="flex items-start justify-between gap-3 p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-bold text-[var(--nova-text)]">Ready to ship</h2>
                <p className="mt-1 text-sm text-[var(--nova-muted)]">Customers see every update you make.</p>
              </div>
              <Link href="/seller/orders" className="shrink-0 text-sm font-semibold text-[var(--nova-primary)] hover:underline">All orders</Link>
            </header>
            {data.toShip.length ? (
              <div className="divide-y divide-[var(--nova-border)] border-t border-[var(--nova-border)]">
                {data.toShip.map((order) => <SellerOrderRow key={order._id} order={order} />)}
              </div>
            ) : (
              <p className="border-t border-[var(--nova-border)] p-5 text-sm text-[var(--nova-muted)] sm:p-6">Nothing to ship right now. New orders appear here.</p>
            )}
          </section>

          <Card title="Low stock" description="5 or fewer left">
            {data.lowStock.length ? (
              <ul className="-my-2 divide-y divide-[var(--nova-border)]">
                {data.lowStock.map((p) => (
                  <li key={p._id}>
                    <Link href={`/seller/products/${p._id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images?.[0]?.url || FALLBACK_IMAGE} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      <span className="min-w-0 flex-1 truncate text-sm text-[var(--nova-text)]">{p.title}</span>
                      <span className={`flex items-center gap-1 text-xs font-bold ${p.inStock <= 0 ? 'text-[var(--nova-danger)]' : 'text-[var(--nova-warning)]'}`}>
                        {p.inStock <= 0 && <AlertTriangle size={13} />}
                        {p.inStock <= 0 ? 'Out' : `${p.inStock} left`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--nova-muted)]">All products are well stocked.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['seller']}>
    <SellerDashboard />
  </AuthGuard>
)

export default Page

import Link from 'next/link'
import { useContext } from 'react'
import { CheckCircle2, ChevronRight, MapPin, Package, Truck, UserRound } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import AccountLayout from '../../../components/account/AccountLayout'
import OrderCard from '../../../components/account/OrderCard'
import StatCard from '../../../components/common/StatCard'
import EmptyState from '../../../components/common/EmptyState'
import { getOrderStatus, ownOrders } from '@/lib/orderStatus'

const QUICK_LINKS = [
  { href: '/account/orders', icon: Package, title: 'Your orders', text: 'Track, view and get help' },
  { href: '/account/addresses', icon: MapPin, title: 'Addresses', text: 'Where we deliver to' },
  { href: '/account/profile', icon: UserRound, title: 'Profile & security', text: 'Name, phone and password' },
]

const AccountOverview = () => {
  const { state } = useContext(DataContext)
  const user = state.auth?.user
  const orders = ownOrders(state.orders, user)

  const delivered = orders.filter((o) => getOrderStatus(o) === 'delivered').length
  const inProgress = orders.filter((o) => ['placed', 'packed', 'shipped'].includes(getOrderStatus(o))).length
  const firstName = (user?.name || '').split(' ')[0]

  return (
    <AccountLayout title={`Hi, ${firstName || 'there'}`} description="Here is what's happening with your orders.">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Orders" value={orders.length} icon={Package} href="/account/orders" />
        <StatCard label="In progress" value={inProgress} icon={Truck} tone="warning" href="/account/orders?status=active" />
        <StatCard label="Delivered" value={delivered} icon={CheckCircle2} tone="success" href="/account/orders?status=delivered" />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--nova-text)]">Recent orders</h2>
          {orders.length > 0 && (
            <Link href="/account/orders" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">View all</Link>
          )}
        </div>
        {orders.length > 0 ? (
          <div className="space-y-3">
            {orders.slice(0, 3).map((order) => <OrderCard key={order._id} order={order} />)}
          </div>
        ) : (
          <EmptyState
            title="No orders yet"
            description="When you place an order it will show up here, with live tracking."
            action={<Link href="/products" className="inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">Start shopping</Link>}
          />
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-[var(--nova-text)]">Manage your account</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {QUICK_LINKS.map(({ href, icon: Icon, title, text }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full items-center gap-3 rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-4 hover:border-[var(--nova-violet-light)]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]"><Icon size={19} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--nova-text)]">{title}</span>
                  <span className="block truncate text-xs text-[var(--nova-muted)]">{text}</span>
                </span>
                <ChevronRight size={17} className="text-[var(--nova-muted)] group-hover:text-[var(--nova-primary)]" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </AccountLayout>
  )
}

export default AccountOverview

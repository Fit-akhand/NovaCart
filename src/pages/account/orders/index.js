import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import { DataContext } from '../../../../store/GlobalState'
import AccountLayout from '../../../../components/account/AccountLayout'
import OrderCard from '../../../../components/account/OrderCard'
import Tabs from '../../../../components/common/Tabs'
import EmptyState from '../../../../components/common/EmptyState'
import { getOrderStatus, ownOrders } from '@/lib/orderStatus'

const FILTERS = {
  all: () => true,
  active: (s) => ['placed', 'packed', 'shipped'].includes(s),
  delivered: (s) => s === 'delivered',
  cancelled: (s) => s === 'cancelled',
}

const Orders = () => {
  const router = useRouter()
  const { state } = useContext(DataContext)
  const orders = ownOrders(state.orders, state.auth?.user)
  const [query, setQuery] = useState('')

  const status = FILTERS[router.query.status] ? router.query.status : 'all'
  const setStatus = (value) =>
    router.replace({ pathname: '/account/orders', query: value === 'all' ? {} : { status: value } }, undefined, { shallow: true })

  const count = (key) => orders.filter((o) => FILTERS[key](getOrderStatus(o))).length

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((o) => {
      if (!FILTERS[status](getOrderStatus(o))) return false
      if (!q) return true
      return (
        String(o._id).toLowerCase().includes(q) ||
        (o.cart || []).some((item) => String(item.title || '').toLowerCase().includes(q))
      )
    })
  }, [orders, status, query])

  return (
    <AccountLayout title="Your orders" description="Track deliveries and see past purchases.">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          label="Order status"
          value={status}
          onChange={setStatus}
          tabs={[
            { value: 'all', label: 'All', count: orders.length },
            { value: 'active', label: 'In progress', count: count('active') },
            { value: 'delivered', label: 'Delivered', count: count('delivered') },
          ]}
        />
        <label className="relative block sm:w-64">
          <span className="sr-only">Search orders</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product or order ID"
            className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]"
          />
        </label>
      </div>

      <div className="mt-5 space-y-3">
        {visible.map((order) => <OrderCard key={order._id} order={order} />)}
      </div>

      {visible.length === 0 && (
        <EmptyState
          className="mt-5"
          title={orders.length ? 'No matching orders' : 'No orders yet'}
          description={orders.length ? 'Try another tab or search.' : 'Your orders will appear here after checkout.'}
          action={!orders.length && (
            <Link href="/products" className="inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">Start shopping</Link>
          )}
        />
      )}
    </AccountLayout>
  )
}

export default Orders

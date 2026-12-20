import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useMemo, useState } from 'react'
import { ChevronRight, Search, ShieldCheck } from 'lucide-react'

import useApiData from '@/hooks/useApiData'
import { formatDate } from '@/lib/orderStatus'
import AuthGuard from '../../../../components/common/AuthGuard'
import Tabs from '../../../../components/common/Tabs'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import ErrorState from '../../../../components/common/ErrorState'
import RoleBadge from '../../../../components/admin/RoleBadge'
import { Avatar } from '../../../../components/account/AccountLayout'

const TABS = [
  { value: 'user', label: 'Customers' },
  { value: 'seller', label: 'Sellers' },
  { value: 'admin', label: 'Admins' },
  { value: 'all', label: 'All' },
]

const AdminUsers = () => {
  const router = useRouter()
  const { data, loading, error, reload } = useApiData('user')
  const users = useMemo(() => data?.users || [], [data])
  const [query, setQuery] = useState('')

  const tab = TABS.some((t) => t.value === router.query.role) ? router.query.role : 'user'
  const setTab = (value) => router.replace({ pathname: '/admin/users', query: value === 'user' ? {} : { role: value } }, undefined, { shallow: true })

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users
      .filter((u) => (tab === 'all' || u.role === tab) && (!q || [u.name, u.email, u.storeName].some((v) => String(v || '').toLowerCase().includes(q))))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  }, [users, tab, query])

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>Users | Admin | NovaCart</title></Head>

      <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Users</h1>
      <p className="mt-1 text-sm text-[var(--nova-muted)]">Everyone with a NovaCart account. Seller approvals live under <Link href="/admin/sellers" className="font-semibold text-[var(--nova-primary)] hover:underline">Sellers</Link>.</p>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs label="Role" value={tab} onChange={setTab}
          tabs={TABS.map((t) => ({ ...t, count: t.value === 'all' ? users.length : users.filter((u) => u.role === t.value).length }))} />
        <label className="relative block xl:w-64 xl:shrink-0">
          <span className="sr-only">Search users</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or email"
            className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]" />
        </label>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState description={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div>
        ) : visible.length ? (
          <ul className="divide-y divide-[var(--nova-border)] overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
            {visible.map((u) => (
              <li key={u._id}>
                <Link href={`/admin/users/${u._id}`} className="group flex items-center gap-3 px-4 py-3 hover:bg-[var(--nova-surface-soft)] sm:px-5">
                  <Avatar user={u} size="h-10 w-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-sm font-semibold text-[var(--nova-text)]">
                      {u.name}{u.root && <ShieldCheck size={14} className="shrink-0 text-[var(--nova-primary)]" aria-label="Super admin" />}
                    </p>
                    <p className="truncate text-xs text-[var(--nova-muted)]">{u.email}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <RoleBadge user={u} />
                    {u.createdAt && <p className="mt-1 text-xs text-[var(--nova-muted)]">Joined {formatDate(u.createdAt)}</p>}
                  </div>
                  <ChevronRight size={17} className="shrink-0 text-[var(--nova-muted)] group-hover:text-[var(--nova-primary)]" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No users found" description="Try another tab or search." />
        )}
      </div>
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminUsers />
  </AuthGuard>
)

export default Page

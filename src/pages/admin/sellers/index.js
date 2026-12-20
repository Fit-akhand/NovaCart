import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useMemo, useState } from 'react'
import { Mail, Phone, Search } from 'lucide-react'

import useApiData from '@/hooks/useApiData'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate } from '@/lib/orderStatus'
import AuthGuard from '../../../../components/common/AuthGuard'
import Tabs from '../../../../components/common/Tabs'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import ErrorState from '../../../../components/common/ErrorState'
import StatusBadge from '../../../../components/common/StatusBadge'
import Button from '../../../../components/common/Button'
import SellerReviewDialog from '../../../../components/admin/SellerReviewDialog'
import { Avatar } from '../../../../components/account/AccountLayout'

const TABS = [
  { value: 'pending', label: 'To review' },
  { value: 'approved', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
]

// Which buttons each seller state offers.
const ACTIONS_FOR = {
  pending: [['approved', 'Approve', 'primary'], ['rejected', 'Reject', 'secondary']],
  approved: [['suspended', 'Suspend', 'secondary']],
  suspended: [['approved', 'Reinstate', 'primary']],
  rejected: [['approved', 'Approve', 'secondary'], ['pending', 'Review again', 'ghost']],
}

const badge = (status) => (status === 'pending' ? 'in_review' : status)

const AdminSellers = () => {
  const router = useRouter()
  const { data, loading, error, reload, setData } = useApiData('admin/sellers')
  const sellers = data?.sellers || []
  const [query, setQuery] = useState('')
  const [review, setReview] = useState(null) // { seller, action }

  const counts = useMemo(
    () => Object.fromEntries(TABS.map((t) => [t.value, t.value === 'all' ? sellers.length : sellers.filter((s) => s.sellerStatus === t.value).length])),
    [sellers]
  )

  // Open "To review" when there are applications, otherwise "Active".
  const tab = TABS.some((t) => t.value === router.query.tab) ? router.query.tab : counts.pending ? 'pending' : 'approved'
  const setTab = (value) => router.replace({ pathname: '/admin/sellers', query: { tab: value } }, undefined, { shallow: true })

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sellers.filter(
      (s) => (tab === 'all' || s.sellerStatus === tab) &&
        (!q || [s.name, s.email, s.storeName].some((v) => String(v || '').toLowerCase().includes(q)))
    )
  }, [sellers, tab, query])

  const onDone = (user) => {
    // Stay on the tab the admin was looking at.
    if (!router.query.tab) router.replace({ pathname: '/admin/sellers', query: { tab } }, undefined, { shallow: true })
    setData((d) => ({ ...d, sellers: d.sellers.map((s) => (s._id === user._id ? { ...s, ...user } : s)) }))
    setReview(null)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>Sellers | Admin | NovaCart</title></Head>

      <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Sellers</h1>
      <p className="mt-1 text-sm text-[var(--nova-muted)]">Review applications and manage who can sell on NovaCart.</p>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs label="Seller status" value={tab} onChange={setTab} tabs={TABS.map((t) => ({ ...t, count: counts[t.value] }))} />
        <label className="relative block xl:w-64 xl:shrink-0">
          <span className="sr-only">Search sellers</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Store, name or email"
            className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]" />
        </label>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState description={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
        ) : visible.length ? (
          <ul className="space-y-3">
            {visible.map((s) => (
              <li key={s._id} className="rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <Avatar user={s} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/users/${s._id}`} className="truncate font-bold text-[var(--nova-text)] hover:text-[var(--nova-primary)]">
                        {s.storeName || s.name}
                      </Link>
                      <StatusBadge status={badge(s.sellerStatus)} />
                    </div>
                    <p className="mt-0.5 text-sm text-[var(--nova-muted)]">{s.name} · joined {formatDate(s.createdAt)}</p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--nova-muted)]">
                      <a href={`mailto:${s.email}`} className="inline-flex items-center gap-1 hover:text-[var(--nova-text)]"><Mail size={12} />{s.email}</a>
                      {s.phone && <a href={`tel:${s.phone}`} className="inline-flex items-center gap-1 hover:text-[var(--nova-text)]"><Phone size={12} />{s.phone}</a>}
                    </p>
                  </div>
                </div>

                {s.sellerStatus !== 'pending' && (
                  <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[var(--nova-surface-soft)] p-3 text-center">
                    <div><dt className="text-xs text-[var(--nova-muted)]">Products</dt><dd className="text-sm font-bold text-[var(--nova-text)]">{s.products}</dd></div>
                    <div><dt className="text-xs text-[var(--nova-muted)]">Units sold</dt><dd className="text-sm font-bold text-[var(--nova-text)]">{s.sold}</dd></div>
                    <div><dt className="text-xs text-[var(--nova-muted)]">Sales</dt><dd className="truncate text-sm font-bold text-[var(--nova-text)]">{formatPrice(s.sales)}</dd></div>
                  </dl>
                )}

                {s.sellerNote && (
                  <p className="mt-3 text-sm text-[var(--nova-text)]"><span className="font-semibold">Note:</span> {s.sellerNote}</p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {(ACTIONS_FOR[s.sellerStatus] || []).map(([action, label, variant]) => (
                    <Button key={action} variant={variant} onClick={() => setReview({ seller: s, action })}>{label}</Button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={tab === 'pending' ? 'No applications to review' : 'No sellers here'}
            description={tab === 'pending' ? 'New applications from /seller/join show up here.' : 'Try another tab or search.'}
          />
        )}
      </div>

      <SellerReviewDialog seller={review?.seller} action={review?.action} onClose={() => setReview(null)} onDone={onDone} />
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminSellers />
  </AuthGuard>
)

export default Page

import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useState } from 'react'
import { Mail, Phone, ShieldCheck, Trash2 } from 'lucide-react'

import { DataContext } from '../../../../store/GlobalState'
import useApiData from '@/hooks/useApiData'
import { deleteData, patchData } from '@/lib/api-client'
import { formatPrice } from '@/lib/formatPrice'
import { formatDate, orderNumber } from '@/lib/orderStatus'
import AuthGuard from '../../../../components/common/AuthGuard'
import Card from '../../../../components/common/Card'
import Button from '../../../../components/common/Button'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import StatusBadge from '../../../../components/common/StatusBadge'
import ConfirmDialog from '../../../../components/common/ConfirmDialog'
import SellerReviewDialog from '../../../../components/admin/SellerReviewDialog'
import { Avatar } from '../../../../components/account/AccountLayout'
import RoleBadge from '../../../../components/admin/RoleBadge'

const SELLER_ACTIONS = {
  pending: [['approved', 'Approve'], ['rejected', 'Reject']],
  approved: [['suspended', 'Suspend']],
  suspended: [['approved', 'Reinstate']],
  rejected: [['approved', 'Approve'], ['pending', 'Review again']],
}

const AdminUserDetail = () => {
  const router = useRouter()
  const { id } = router.query
  const { state, dispatch } = useContext(DataContext)
  const me = state.auth?.user
  const { data, loading, error, setData } = useApiData(id ? `user/${id}` : null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [review, setReview] = useState(null)

  if (loading && !data) {
    return <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 lg:px-8"><Skeleton className="h-28 rounded-2xl" /><Skeleton className="h-48 rounded-2xl" /></div>
  }
  if (error || !data?.user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
        <EmptyState title="User not found" description={error}
          action={<Link href="/admin/users" className="text-sm font-semibold text-[var(--nova-primary)] hover:underline">Back to users</Link>} />
      </div>
    )
  }

  const { user, summary, recentOrders } = data
  const locked = user.root || String(user._id) === String(me?._id)
  const sellerStatus = user.role === 'seller' ? user.sellerStatus || 'approved' : null

  const changeRole = async (role) => {
    setBusy(true)
    const res = await patchData(`user/${user._id}`, { role }, state.auth.token)
    setBusy(false)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    setData((d) => ({ ...d, user: { ...d.user, role } }))
    dispatch({ type: 'NOTIFY', payload: { success: res.msg } })
  }

  const remove = async () => {
    setConfirmDelete(false)
    const res = await deleteData(`user/${user._id}`, state.auth.token)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    dispatch({ type: 'NOTIFY', payload: { success: res.msg } })
    router.push('/admin/users')
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
      <Head><title>{`${user.name} | Admin | NovaCart`}</title></Head>

      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-5 sm:flex-row sm:items-center sm:p-6">
        <Avatar user={user} size="h-16 w-16 text-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-xl font-bold text-[var(--nova-text)] sm:text-2xl">{user.name}</h1>
            <RoleBadge user={user} />
            {sellerStatus && <StatusBadge status={sellerStatus === 'pending' ? 'in_review' : sellerStatus} />}
          </div>
          {user.storeName && <p className="mt-0.5 text-sm font-semibold text-[var(--nova-primary)]">{user.storeName}</p>}
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--nova-muted)]">
            <a href={`mailto:${user.email}`} className="inline-flex items-center gap-1 hover:text-[var(--nova-text)]"><Mail size={14} />{user.email}</a>
            {user.phone && <a href={`tel:${user.phone}`} className="inline-flex items-center gap-1 hover:text-[var(--nova-text)]"><Phone size={14} />{user.phone}</a>}
            {user.createdAt && <span>Joined {formatDate(user.createdAt)}</span>}
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_300px]">
        <Card
          title="Recent orders"
          description={`${summary.orders} orders · ${formatPrice(summary.spent)} spent`}
        >
          {recentOrders.length ? (
            <ul className="-my-2 divide-y divide-[var(--nova-border)]">
              {recentOrders.map((o) => (
                <li key={o._id}>
                  <Link href={`/admin/orders/${o._id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[var(--nova-text)]">{orderNumber(o)}</span>
                      <span className="block text-xs text-[var(--nova-muted)]">{formatDate(o.createdAt)} · {o.items} items</span>
                    </span>
                    <StatusBadge status={o.status} />
                    <span className="w-20 text-right text-sm font-semibold">{formatPrice(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--nova-muted)]">No orders yet.</p>
          )}
        </Card>

        <div className="space-y-5">
          {sellerStatus && (
            <Card title="Seller account" description={`${summary.products} products listed`}>
              {user.sellerNote && <p className="mb-3 text-sm text-[var(--nova-text)]"><span className="font-semibold">Note:</span> {user.sellerNote}</p>}
              <div className="flex flex-wrap gap-2">
                {(SELLER_ACTIONS[sellerStatus] || []).map(([action, label]) => (
                  <Button key={action} variant={action === 'approved' ? 'primary' : 'secondary'} onClick={() => setReview(action)}>{label}</Button>
                ))}
              </div>
            </Card>
          )}

          <Card title="Access">
            {locked ? (
              <p className="flex gap-2 text-sm text-[var(--nova-muted)]">
                <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--nova-primary)]" />
                {user.root ? 'The super admin account cannot be changed.' : 'You cannot change your own account here.'}
              </p>
            ) : (
              <div className="space-y-3">
                {user.role === 'user' && (
                  <Button variant="secondary" loading={busy} onClick={() => changeRole('admin')} className="w-full">Make admin</Button>
                )}
                {user.role === 'admin' && (
                  <Button variant="secondary" loading={busy} onClick={() => changeRole('user')} className="w-full">Remove admin access</Button>
                )}
                <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="w-full text-[var(--nova-danger)]">
                  <Trash2 size={16} className="mr-2" /> Delete account
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this account?"
        description={`${user.name} (${user.email}) will be removed. Their past orders stay for your records. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
      <SellerReviewDialog
        seller={review ? user : null}
        action={review}
        onClose={() => setReview(null)}
        onDone={(next) => { setData((d) => ({ ...d, user: { ...d.user, ...next } })); setReview(null) }}
      />
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminUserDetail />
  </AuthGuard>
)

export default Page

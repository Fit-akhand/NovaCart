import Link from 'next/link'
import { Clock3, ShieldAlert, XCircle } from 'lucide-react'

const COPY = {
  pending: {
    icon: Clock3,
    tone: 'text-[var(--nova-warning)] bg-[color-mix(in_srgb,var(--nova-warning)_14%,transparent)]',
    title: 'Your application is being reviewed',
    text: 'Thanks for applying to sell on NovaCart. Our team checks every new seller, usually within 1-2 working days. Selling unlocks here as soon as you are approved.',
  },
  rejected: {
    icon: XCircle,
    tone: 'text-[var(--nova-danger)] bg-[color-mix(in_srgb,var(--nova-danger)_12%,transparent)]',
    title: 'Your application was not approved',
    text: 'You can still shop on NovaCart with this account. Contact support if you think this was a mistake.',
  },
  suspended: {
    icon: ShieldAlert,
    tone: 'text-[var(--nova-danger)] bg-[color-mix(in_srgb,var(--nova-danger)_12%,transparent)]',
    title: 'Your seller account is suspended',
    text: 'Your products are paused and you cannot accept new orders. Contact support to resolve this.',
  },
}

// Shown in place of every /seller page until the account is approved.
const SellerStatusScreen = ({ user }) => {
  const copy = COPY[user?.sellerStatus] || COPY.pending
  const Icon = copy.icon

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-20">
      <div className="rounded-3xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-6 text-center sm:p-10">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${copy.tone}`}>
          <Icon size={26} />
        </span>
        <h1 className="mt-5 text-xl font-bold text-[var(--nova-text)] sm:text-2xl">{copy.title}</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--nova-muted)]">{copy.text}</p>

        {user?.sellerNote && (
          <p className="mt-5 rounded-xl bg-[var(--nova-surface-soft)] p-4 text-left text-sm text-[var(--nova-text)]">
            <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--nova-muted)]">Note from NovaCart</span>
            {user.sellerNote}
          </p>
        )}

        <dl className="mt-6 grid gap-2 rounded-xl border border-[var(--nova-border)] p-4 text-left text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-[var(--nova-muted)]">Store</dt><dd className="font-semibold text-[var(--nova-text)]">{user?.storeName || '—'}</dd></div>
          <div><dt className="text-xs text-[var(--nova-muted)]">Account</dt><dd className="truncate font-semibold text-[var(--nova-text)]">{user?.email}</dd></div>
        </dl>

        <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">
          Go to the store
        </Link>
      </div>
    </div>
  )
}

export default SellerStatusScreen

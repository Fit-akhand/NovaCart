import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext } from 'react'
import { LayoutDashboard, LogOut, MapPin, Package, Store, UserRound } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import useLogout from '@/hooks/useLogout'
import Container from '../common/Container'
import AuthGuard from '../common/AuthGuard'

export const ACCOUNT_NAV = [
  { href: '/account', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/account/orders', label: 'Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/profile', label: 'Profile & security', icon: UserRound },
]

const isActive = (item, pathname) =>
  item.exact ? pathname === item.href : pathname.startsWith(item.href)

// Customer account shell: side navigation on desktop, scrollable
// tabs on phones. Every account page renders inside it.
const AccountLayout = ({ title, description, actions, children }) => {
  const router = useRouter()
  const { state } = useContext(DataContext)
  const user = state.auth?.user
  const logout = useLogout()

  const dashboard =
    user?.role === 'admin'
      ? { href: '/admin', label: 'Admin dashboard' }
      : user?.role === 'seller'
        ? { href: '/seller', label: 'Seller dashboard' }
        : null

  return (
    <AuthGuard>
      <Head>
        <title>{`${title} | My account | NovaCart`}</title>
      </Head>

      <div className="bg-[var(--nova-bg)] pb-12 pt-5 sm:pt-8">
        <Container>
          <div className="flex gap-8">
            <aside className="hidden w-60 shrink-0 lg:block" aria-label="Account">
              <div className="sticky top-[calc(var(--navbar-height)+1.5rem)] space-y-4">
                <div className="flex items-center gap-3 px-1">
                  <Avatar user={user} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--nova-text)]">{user?.name}</p>
                    <p className="truncate text-xs text-[var(--nova-muted)]">{user?.email}</p>
                  </div>
                </div>

                <nav className="rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-2">
                  {ACCOUNT_NAV.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item, router.pathname)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]'
                            : 'text-[var(--nova-text)] hover:bg-[var(--nova-surface-soft)]'
                        }`}
                      >
                        <Icon size={17} /> {item.label}
                      </Link>
                    )
                  })}
                  {dashboard && (
                    <Link href={dashboard.href} className="mt-1 flex items-center gap-3 rounded-xl border-t border-[var(--nova-border)] px-3 py-2.5 text-sm font-medium text-[var(--nova-text)] hover:bg-[var(--nova-surface-soft)]">
                      <Store size={17} /> {dashboard.label}
                    </Link>
                  )}
                  <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--nova-danger)] hover:bg-[var(--nova-surface-soft)]">
                    <LogOut size={17} /> Sign out
                  </button>
                </nav>
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              <nav aria-label="Account" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden">
                {ACCOUNT_NAV.map((item) => {
                  const active = isActive(item, router.pathname)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${
                        active
                          ? 'border-[var(--nova-primary)] bg-[var(--nova-primary)] text-white'
                          : 'border-[var(--nova-border)] bg-[var(--nova-surface)] text-[var(--nova-text)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </nav>

              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">{title}</h1>
                  {description && <p className="mt-1 text-sm text-[var(--nova-muted)]">{description}</p>}
                </div>
                {actions}
              </div>

              {children}
            </div>
          </div>
        </Container>
      </div>
    </AuthGuard>
  )
}

export const Avatar = ({ user, size = 'h-11 w-11 text-base' }) =>
  user?.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatar} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-[var(--nova-primary)] font-bold text-white`}>
      {(user?.name || 'U').charAt(0).toUpperCase()}
    </span>
  )

export default AccountLayout

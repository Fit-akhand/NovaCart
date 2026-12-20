import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useEffect, useRef, useState } from 'react'
import { Home, LayoutGrid, Search, ShoppingCart, User, X } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'

// Customer navigation on phones: fixed to the bottom, thumb-reachable.
// Hidden from md up, where the header has the full navigation.
const MobileTabBar = () => {
  const router = useRouter()
  const { state } = useContext(DataContext)
  const { auth, cart } = state

  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  const cartCount =
    cart?.reduce((total, item) => total + (item.quantity || 1), 0) || 0

  const accountHref = auth?.token ? '/account' : '/signin'

  const tabs = [
    { key: 'home', href: '/', label: 'Home', icon: Home, active: router.pathname === '/' },
    {
      key: 'shop',
      href: '/products',
      label: 'Shop',
      icon: LayoutGrid,
      active: router.pathname.startsWith('/products') || router.pathname === '/deals',
    },
    { key: 'search', label: 'Search', icon: Search, active: searchOpen },
    {
      key: 'cart',
      href: '/cart',
      label: 'Cart',
      icon: ShoppingCart,
      badge: cartCount,
      active: router.pathname === '/cart',
    },
    {
      key: 'account',
      href: accountHref,
      label: auth?.token ? 'Account' : 'Sign in',
      icon: User,
      active: router.pathname.startsWith('/account') || router.pathname === '/signin',
    },
  ]

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    const close = () => setSearchOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  const submitSearch = (event) => {
    event.preventDefault()
    const value = query.trim()
    router.push(value ? `/products?search=${encodeURIComponent(value)}` : '/products')
  }

  const tabClass = (active) =>
    `relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
      active ? 'text-[var(--nova-primary)]' : 'text-[var(--nova-muted)]'
    }`

  return (
    <>
      {searchOpen && (
        <div className="fixed inset-0 z-[1200] md:hidden">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <form
            onSubmit={submitSearch}
            role="search"
            className="absolute inset-x-0 top-0 flex items-center gap-2 border-b border-[var(--nova-border)] bg-[var(--nova-surface)] p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] shadow-[var(--shadow-md)]"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]"
              />
              <input
                ref={inputRef}
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="h-11 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface-soft)] pl-10 pr-3 text-base text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]"
              />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--nova-text)] hover:bg-[var(--nova-surface-soft)]"
            >
              <X size={20} />
            </button>
          </form>
        </div>
      )}

      <nav
        aria-label="Store navigation"
        className="fixed inset-x-0 bottom-0 z-[1000] border-t border-[var(--nova-border)] bg-[color-mix(in_srgb,var(--nova-surface)_94%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <ul className="flex">
          {tabs.map(({ key, href, label, icon: Icon, badge, active }) => {
            const inner = (
              <>
                <span className="relative">
                  <Icon size={21} strokeWidth={active ? 2.4 : 2} />
                  {badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[var(--nova-primary)] px-1 text-[9px] font-bold leading-none text-white">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </span>
                {label}
              </>
            )
            return (
              <li key={key} className="flex flex-1">
                {href ? (
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={tabClass(active)}
                  >
                    {inner}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    aria-expanded={searchOpen}
                    className={tabClass(active)}
                  >
                    {inner}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

export default MobileTabBar

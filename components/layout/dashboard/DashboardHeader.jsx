import Link from 'next/link'
import { LogOut, Menu, Store } from 'lucide-react'

import useLogout from '@/hooks/useLogout'
import BrandLogo from '../../common/BrandLogo'
import ThemeToggle from '../../common/ThemeToggle'

const DashboardHeader = ({ label, userName, onMenuClick }) => {
  const logout = useLogout()

  return (
    <header className="sticky top-0 z-[900] flex h-[calc(4rem+env(safe-area-inset-top))] items-center justify-between gap-3 border-b border-[var(--nova-border)] bg-[var(--nova-surface)] px-3 pt-[env(safe-area-inset-top)] sm:px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {onMenuClick && (
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={`Open ${label.toLowerCase()} menu`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--nova-surface-soft)] lg:hidden"
        >
          <Menu size={20} />
        </button>
        )}
        <BrandLogo compact />
        <span className="hidden rounded-full bg-[var(--nova-lavender-soft)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--nova-primary)] sm:inline">
          {label}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        {userName && (
          <span className="hidden max-w-[160px] truncate text-sm text-[var(--nova-muted)] md:inline">
            {userName}
          </span>
        )}
        <Link
          href="/"
          aria-label="View store"
          className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[var(--nova-text)] hover:bg-[var(--nova-lavender-soft)] hover:text-[var(--nova-primary)]"
        >
          <Store size={17} />
          <span className="hidden sm:inline">View store</span>
        </Link>
        <ThemeToggle />
        <button
          type="button"
          onClick={logout}
          aria-label="Sign out"
          className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[var(--nova-danger)] hover:bg-[var(--nova-surface-soft)]"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  )
}

export default DashboardHeader

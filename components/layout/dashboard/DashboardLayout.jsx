import { useCallback, useState } from 'react'

import DashboardHeader from './DashboardHeader'
import SkipLink from '../../common/SkipLink'
import DashboardSidebar from './DashboardSidebar'
import DashboardPageBar from './DashboardPageBar'
import { DASHBOARDS } from './dashboardNav'

// Shared shell for the seller and admin areas: top bar, sidebar
// (drawer on mobile), back bar with breadcrumbs, then the page.
const DashboardLayout = ({ area, userName, loading, hideNav = false, children }) => {
  const config = DASHBOARDS[area]
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="flex min-h-screen min-w-0 w-full flex-col bg-[var(--nova-bg)] text-[var(--nova-text)]">
      <SkipLink />
      <DashboardHeader
        label={config.label}
        userName={userName}
        onMenuClick={hideNav ? null : () => setMenuOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        {!hideNav && <DashboardSidebar config={config} open={menuOpen} onClose={closeMenu} />}

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          {loading ? (
            <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-[var(--nova-muted)]">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--nova-border)] border-t-[var(--nova-primary)]" />
              Loading...
            </div>
          ) : (
            <>
              {!hideNav && <DashboardPageBar area={area} />}
              {children}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout

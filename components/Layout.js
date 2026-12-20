import { useRouter } from 'next/router'
import { useContext } from 'react'
import { DataContext } from '../store/GlobalState'
import Notify from './Notify'
import Modal from './common/Modal'
import SkipLink from './common/SkipLink'
import StoreHeader from './layout/StoreHeader'
import StoreFooter from './layout/StoreFooter'
import MobileTabBar from './layout/MobileTabBar'
import DashboardLayout from './layout/dashboard/DashboardLayout'
import { getDashboardArea } from './layout/dashboard/dashboardNav'
import SellerStatusScreen from './seller/SellerStatusScreen'

// Full-screen sign-in / sign-up pages render without any chrome.
const AUTH_PAGES = ['/signin', '/register', '/seller/signin', '/seller/join']

function Layout({ children }) {
  const router = useRouter()
  const { state } = useContext(DataContext)
  const user = state?.auth?.user

  if (AUTH_PAGES.includes(router.pathname)) {
    return (
      <div className="min-h-screen min-w-0 w-full bg-[var(--nova-bg)] text-[var(--nova-text)]">
        <Notify />
        <Modal />
        {children}
      </div>
    )
  }

  const area = getDashboardArea(router.pathname)

  if (area) {
    const sellerBlocked =
      area === 'seller' && user?.role === 'seller' && user.sellerStatus !== 'approved'

    // Until auth has loaded show the shell with a spinner, never the
    // store. A wrong role still renders the page so its guard redirects.
    return (
      <>
        <Notify />
        <Modal />
        <DashboardLayout
          area={area}
          userName={user?.name}
          loading={!user}
          hideNav={sellerBlocked}
        >
          {/* Sellers who are not approved yet only see their status. */}
          {sellerBlocked ? <SellerStatusScreen user={user} /> : children}
        </DashboardLayout>
      </>
    )
  }

  return (
    <div className="flex min-h-screen min-w-0 w-full flex-col bg-[var(--nova-bg)] text-[var(--nova-text)]">
      <SkipLink />
      <StoreHeader />

      <Notify />
      <Modal />

      {/* Bottom padding keeps content clear of the mobile tab bar. */}
      <main id="main-content" tabIndex={-1} className="min-w-0 w-full flex-1 pb-20 outline-none md:pb-0">
        {children}
      </main>

      <StoreFooter />
      <MobileTabBar />
    </div>
  )
}

export default Layout

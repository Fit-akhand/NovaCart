import Head from 'next/head'
import Link from 'next/link'
import { useContext } from 'react'
import { RotateCcw, ShieldCheck, Store, Truck } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { getData } from '@/lib/api-client'
import { baseUrlFromReq, fetchProducts } from '../../utils/catalog'
import Container from '../../components/common/Container'
import EmptyState from '../../components/common/EmptyState'
import HeroCarousel from '../../components/home/HeroCarousel'
import CategoryRail from '../../components/home/CategoryRail'
import ProductRail from '../../components/home/ProductRail'

const PROMISES = [
  { icon: ShieldCheck, title: 'Secure payments', text: 'Razorpay checkout' },
  { icon: Truck, title: 'Order tracking', text: 'From packed to delivered' },
  { icon: Store, title: 'Verified sellers', text: 'Approved by NovaCart' },
  { icon: RotateCcw, title: 'Easy support', text: 'Help with every order' },
]

const Home = ({ heroes, deals, popular, latest }) => {
  const { state } = useContext(DataContext)
  const role = state.auth?.user?.role
  const hasProducts = deals.length + popular.length + latest.length > 0

  return (
    <>
      <Head>
        <title>NovaCart — Shop smarter. Live better.</title>
        <meta name="description" content="Shop everyday products from verified sellers on NovaCart, with secure checkout and order tracking." />
      </Head>

      <div className="bg-[var(--nova-bg)] pb-12">
        <Container className="space-y-10 pt-4 sm:space-y-14 sm:pt-6">
          <HeroCarousel heroes={heroes} />

          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-3 rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-3 sm:p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]">
                  <Icon size={19} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[var(--nova-text)]">{title}</span>
                  <span className="block truncate text-xs text-[var(--nova-muted)]">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <CategoryRail categories={state.categories} />

          <ProductRail id="home-deals" title="Today's deals" subtitle="Category discounts, applied at checkout" href="/deals" products={deals} />
          <ProductRail id="home-popular" title="Best sellers" href="/products?sort=popular" products={popular} />
          <ProductRail id="home-new" title="New arrivals" href="/products" products={latest} />

          {!hasProducts && (
            <EmptyState title="The shelves are being stocked" description="Products will appear here as soon as sellers list them." />
          )}

          {!role || role === 'user' ? (
            <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--nova-primary)]">Seller Center</p>
                <h2 className="mt-2 text-xl font-bold text-[var(--nova-text)] sm:text-2xl">Sell on NovaCart</h2>
                <p className="mt-1 max-w-lg text-sm text-[var(--nova-muted)]">
                  List your products, ship orders and track your sales from one dashboard.
                </p>
              </div>
              <Link href="/seller/join" className="inline-flex h-11 shrink-0 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">
                Become a seller
              </Link>
            </section>
          ) : null}
        </Container>
      </div>
    </>
  )
}

export async function getServerSideProps({ req, res }) {
  const baseUrl = baseUrlFromReq(req)

  const [deals, popular, latest, heroRes] = await Promise.all([
    fetchProducts({ deals: true, limit: 8 }, baseUrl),
    fetchProducts({ sort: 'popular', limit: 8 }, baseUrl),
    fetchProducts({ sort: 'newest', limit: 8 }, baseUrl),
    getData('heroes', '', baseUrl).catch(() => null),
  ])

  const heroes = (Array.isArray(heroRes?.heroes) ? heroRes.heroes : [])
    .filter((hero) => hero?.isActive && hero.image)
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))

  // Short shared cache: the home page is the same for everyone.
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')

  return {
    props: {
      heroes,
      deals: deals.products,
      // Only show "best sellers" that have actually sold.
      popular: popular.products.filter((p) => Number(p.sold) > 0),
      latest: latest.products,
    },
  }
}

export default Home

import Head from 'next/head'
import Link from 'next/link'
import { useContext, useEffect, useState } from 'react'
import { BadgePercent } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { baseUrlFromReq, fetchProducts, PAGE_SIZE } from '../../utils/catalog'
import Container from '../../components/common/Container'
import EmptyState from '../../components/common/EmptyState'
import Button from '../../components/common/Button'
import ProductGrid from '../../components/product/ProductGrid'

const Deals = ({ initialProducts, total }) => {
  const { state } = useContext(DataContext)
  const [products, setProducts] = useState(initialProducts)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  useEffect(() => setProducts(initialProducts), [initialProducts])

  // Categories running a discount, biggest first.
  const onSale = (state.categories || [])
    .filter((c) => c.isActive !== false && c.discountActive && c.discountPercent > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent)

  const loadMore = async () => {
    setLoading(true)
    const res = await fetchProducts({ deals: true, page: page + 1 })
    setProducts((current) => [...current, ...res.products])
    setPage((p) => p + 1)
    setLoading(false)
  }

  return (
    <>
      <Head>
        <title>Deals | NovaCart</title>
      </Head>

      <div className="bg-[var(--nova-bg)] pb-12 pt-5 sm:pt-8">
        <Container>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]">
              <BadgePercent size={22} />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Today&apos;s deals</h1>
              <p className="text-sm text-[var(--nova-muted)]">{total} discounted {total === 1 ? 'product' : 'products'}</p>
            </div>
          </div>

          {onSale.length > 0 && (
            <ul className="-mx-4 mt-5 flex gap-2 overflow-x-auto [scrollbar-width:none] px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {onSale.map((c) => (
                <li key={c._id} className="shrink-0">
                  <Link
                    href={c.parentCategory ? `/products?category=${c.parentCategory?._id || c.parentCategory}&subcategory=${c._id}` : `/products?category=${c._id}`}
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--nova-border)] bg-[var(--nova-surface)] px-4 text-sm font-semibold text-[var(--nova-text)] hover:border-[var(--nova-violet-light)]"
                  >
                    {c.name}
                    <span className="text-xs font-bold text-[var(--nova-success)]">-{c.discountPercent}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            {products.length > 0 ? (
              <>
                <ProductGrid products={products} />
                {products.length < total && (
                  <div className="mt-8 flex justify-center">
                    <Button variant="secondary" onClick={loadMore} loading={loading}>Load more deals</Button>
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                title="No deals right now"
                description="Check back soon, discounts change often."
                action={<Link href="/products" className="inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white">Browse all products</Link>}
              />
            )}
          </div>
        </Container>
      </div>
    </>
  )
}

export async function getServerSideProps({ req }) {
  const { products, total } = await fetchProducts({ deals: true, limit: PAGE_SIZE }, baseUrlFromReq(req))
  return { props: { initialProducts: products, total } }
}

export default Deals

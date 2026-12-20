import Head from 'next/head'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import { baseUrlFromReq, fetchProducts, PAGE_SIZE, SORT_OPTIONS } from '../../../utils/catalog'
import Container from '../../../components/common/Container'
import EmptyState from '../../../components/common/EmptyState'
import Button from '../../../components/common/Button'
import ProductGrid from '../../../components/product/ProductGrid'
import CatalogFilters from '../../../components/product/CatalogFilters'

const Products = ({ initialProducts, total, query }) => {
  const router = useRouter()
  const { state } = useContext(DataContext)
  const { categories = [] } = state

  const [products, setProducts] = useState(initialProducts)
  const [page, setPage] = useState(1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // New server results (filters changed) replace the list.
  useEffect(() => {
    setProducts(initialProducts)
    setPage(1)
  }, [initialProducts])

  useEffect(() => {
    document.body.style.overflow = filtersOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [filtersOpen])

  // Every filter lives in the URL so results can be shared and the
  // back button works. Empty values are dropped.
  const applyQuery = (changes) => {
    const next = { ...query, ...changes }
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v))
    setFiltersOpen(false)
    router.push({ pathname: '/products', query: clean }, undefined, { scroll: true })
  }

  const loadMore = async () => {
    setLoadingMore(true)
    const nextPage = page + 1
    const res = await fetchProducts({ ...query, page: nextPage })
    setProducts((current) => [...current, ...res.products])
    setPage(nextPage)
    setLoadingMore(false)
  }

  const nameOf = (id) => categories.find((c) => String(c._id) === String(id))?.name
  const chips = [
    query.search && { key: 'search', label: `“${query.search}”` },
    query.category && { key: 'category', label: nameOf(query.category) || 'Category', clear: { category: '', subcategory: '' } },
    query.subcategory && { key: 'subcategory', label: nameOf(query.subcategory) || 'Type' },
  ].filter(Boolean)

  const heading = query.search
    ? `Results for “${query.search}”`
    : nameOf(query.subcategory) || nameOf(query.category) || 'All products'

  const filters = (
    <CatalogFilters
      categories={categories}
      category={query.category}
      subcategory={query.subcategory}
      onChange={applyQuery}
    />
  )

  return (
    <>
      <Head>
        <title>{`${heading} | NovaCart`}</title>
      </Head>

      <div className="bg-[var(--nova-bg)] pb-12 pt-5 sm:pt-8">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">{heading}</h1>
              <p className="mt-1 text-sm text-[var(--nova-muted)]" aria-live="polite">
                {total} {total === 1 ? 'product' : 'products'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] px-4 text-sm font-semibold text-[var(--nova-text)] lg:hidden"
              >
                <SlidersHorizontal size={16} /> Filters
              </button>
              <label className="sr-only" htmlFor="sort">Sort by</label>
              <select
                id="sort"
                value={query.sort || 'newest'}
                onChange={(e) => applyQuery({ sort: e.target.value === 'newest' ? '' : e.target.value })}
                className="h-10 flex-1 rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] px-3 text-sm font-medium text-[var(--nova-text)] outline-none focus:border-[var(--nova-primary)] sm:flex-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => applyQuery(chip.clear || { [chip.key]: '' })}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--nova-lavender-soft)] pl-3 pr-2 text-xs font-semibold text-[var(--nova-primary)]"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label} <X size={14} />
                </button>
              ))}
              <button type="button" onClick={() => router.push('/products')} className="text-xs font-semibold text-[var(--nova-muted)] hover:text-[var(--nova-primary)]">
                Clear all
              </button>
            </div>
          )}

          <div className="mt-6 flex gap-8">
            <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">
              <div className="sticky top-[calc(var(--navbar-height)+1.5rem)] rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-3">
                {filters}
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              {products.length > 0 ? (
                <>
                  <ProductGrid products={products} className="xl:grid-cols-3 2xl:grid-cols-4" />
                  {products.length < total && (
                    <div className="mt-8 flex flex-col items-center gap-2">
                      <p className="text-xs text-[var(--nova-muted)]">Showing {products.length} of {total}</p>
                      <Button variant="secondary" onClick={loadMore} loading={loadingMore}>
                        {loadingMore ? 'Loading...' : 'Load more'}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  title="No products found"
                  description="Try a different search or remove a filter."
                  action={<Button variant="secondary" onClick={() => router.push('/products')}>Clear filters</Button>}
                />
              )}
            </div>
          </div>
        </Container>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[1300] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" aria-label="Close filters" onClick={() => setFiltersOpen(false)} className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-[var(--nova-surface)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-base font-bold text-[var(--nova-text)]">Filters</p>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--nova-surface-soft)]">
                <X size={20} />
              </button>
            </div>
            {filters}
          </div>
        </div>
      )}
    </>
  )
}

export async function getServerSideProps({ query, req }) {
  const pick = (key) => (typeof query[key] === 'string' ? query[key].trim().slice(0, 100) : '')
  const clean = {
    search: pick('search'),
    category: pick('category'),
    subcategory: pick('subcategory'),
    sort: SORT_OPTIONS.some((o) => o.value === pick('sort')) ? pick('sort') : '',
  }

  const { products, total } = await fetchProducts({ ...clean, limit: PAGE_SIZE }, baseUrlFromReq(req))

  return {
    props: {
      initialProducts: products,
      total,
      query: Object.fromEntries(Object.entries(clean).filter(([, v]) => v)),
    },
  }
}

export default Products

import Head from 'next/head'
import Link from 'next/link'
import { useContext, useMemo, useState } from 'react'
import { ExternalLink, Pencil, PackagePlus, Search, Trash2 } from 'lucide-react'

import { DataContext } from '../../../../store/GlobalState'
import useApiData from '@/hooks/useApiData'
import { deleteData } from '@/lib/api-client'
import { formatPrice } from '@/lib/formatPrice'
import AuthGuard from '../../../../components/common/AuthGuard'
import Tabs from '../../../../components/common/Tabs'
import Skeleton from '../../../../components/common/Skeleton'
import EmptyState from '../../../../components/common/EmptyState'
import ErrorState from '../../../../components/common/ErrorState'
import ConfirmDialog from '../../../../components/common/ConfirmDialog'
import { FALLBACK_IMAGE, getPricing } from '../../../../components/product/ProductCard'
import { getEffectiveDiscount } from '../../../../utils/productPricing'
import StockInput from '../../../../components/product/StockInput'

const STOCK_FILTERS = {
  all: { label: 'All', match: () => true },
  low: { label: 'Low stock', match: (n) => n > 0 && n <= 5 },
  out: { label: 'Out of stock', match: (n) => n <= 0 },
}

const SellerProducts = () => {
  const { state, dispatch } = useContext(DataContext)
  const { data, loading, error, reload, setData } = useApiData('seller/products')
  const products = data?.products || []
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter(
      (p) => STOCK_FILTERS[tab].match(Number(p.inStock) || 0) && (!q || p.title.toLowerCase().includes(q))
    )
  }, [products, tab, query])

  const patchProduct = (id, changes) =>
    setData((d) => ({ ...d, products: d.products.map((p) => (p._id === id ? { ...p, ...changes } : p)) }))

  const confirmDelete = async () => {
    const product = toDelete
    setToDelete(null)
    const res = await deleteData(`seller/products?id=${product._id}`, state.auth.token)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    setData((d) => ({ ...d, products: d.products.filter((p) => p._id !== product._id) }))
    dispatch({ type: 'NOTIFY', payload: { success: 'Product deleted.' } })
  }

  const price = (p) => {
    const discountPercent = getEffectiveDiscount(p.category, p.subcategory)
    return getPricing({ ...p, discountPercent, originalPrice: p.price, discountedPrice: Math.round(p.price * (1 - discountPercent / 100) * 100) / 100 })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <Head><title>Products | Seller | NovaCart</title></Head>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-[var(--nova-muted)]">{products.length} listed. Change stock right here; edit for everything else.</p>
        </div>
        <Link href="/seller/products/new" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">
          <PackagePlus size={17} /> Add product
        </Link>
      </div>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs label="Stock" value={tab} onChange={setTab}
          tabs={Object.entries(STOCK_FILTERS).map(([value, f]) => ({ value, label: f.label, count: products.filter((p) => f.match(Number(p.inStock) || 0)).length }))} />
        <label className="relative block xl:w-64 xl:shrink-0">
          <span className="sr-only">Search products</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your products"
            className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]" />
        </label>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState description={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div>
        ) : visible.length ? (
          <ul className="divide-y divide-[var(--nova-border)] overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
            <li className="hidden grid-cols-[1fr_120px_110px_80px_120px] gap-4 bg-[var(--nova-surface-soft)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--nova-muted)] md:grid">
              <span>Product</span><span>Price</span><span>Stock</span><span>Sold</span><span className="text-right">Actions</span>
            </li>
            {visible.map((p) => {
              const { price: now, original, discount } = price(p)
              return (
                <li key={p._id} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 md:grid-cols-[1fr_120px_110px_80px_120px] md:gap-4 md:px-5">
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images?.[0]?.url || FALLBACK_IMAGE} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--nova-text)]">{p.title}</p>
                      <p className="truncate text-xs text-[var(--nova-muted)]">{p.category?.name || 'Uncategorised'}</p>
                      <p className="mt-0.5 text-xs text-[var(--nova-text)] md:hidden">{formatPrice(now)} · {p.sold || 0} sold</p>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-semibold text-[var(--nova-text)]">{formatPrice(now)}</p>
                    {discount > 0 && <p className="text-xs text-[var(--nova-muted)]"><s>{formatPrice(original)}</s> −{discount}%</p>}
                  </div>
                  <div className="order-last col-span-2 flex items-center justify-between md:order-none md:col-span-1 md:block">
                    <span className="text-xs text-[var(--nova-muted)] md:hidden">Stock</span>
                    <StockInput key={`${p._id}-${p.inStock}`} product={p} onSaved={(stock) => patchProduct(p._id, { inStock: stock })} />
                  </div>
                  <p className="hidden text-sm text-[var(--nova-text)] md:block">{p.sold || 0}</p>
                  <div className="flex justify-end gap-1">
                    <Link href={`/products/${p._id}`} target="_blank" aria-label={`View ${p.title} in store`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-text)]"><ExternalLink size={16} /></Link>
                    <Link href={`/seller/products/${p._id}`} aria-label={`Edit ${p.title}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-primary)]"><Pencil size={16} /></Link>
                    <button type="button" onClick={() => setToDelete(p)} aria-label={`Delete ${p.title}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-danger)]"><Trash2 size={16} /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState
            title={products.length ? 'No matching products' : 'No products yet'}
            description={products.length ? 'Try another filter or search.' : 'Add your first product to start selling.'}
            action={!products.length && <Link href="/seller/products/new" className="inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white">Add product</Link>}
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this product?"
        description={toDelete ? `“${toDelete.title}” will be removed from the store. This cannot be undone.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['seller']}>
    <SellerProducts />
  </AuthGuard>
)

export default Page

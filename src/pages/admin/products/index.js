import Head from 'next/head'
import Link from 'next/link'
import { useContext, useMemo, useState } from 'react'
import { ExternalLink, PackagePlus, Pencil, Search, Trash2 } from 'lucide-react'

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
import StockInput from '../../../../components/product/StockInput'
import { FALLBACK_IMAGE } from '../../../../components/product/ProductCard'

const TABS = {
  all: { label: 'All', match: () => true },
  novacart: { label: 'NovaCart', match: (p) => p.ownerType === 'admin' },
  sellers: { label: 'Sellers', match: (p) => p.ownerType !== 'admin' },
  out: { label: 'Out of stock', match: (p) => (Number(p.inStock) || 0) <= 0 },
}

const sellerName = (p) => (p.ownerType === 'admin' ? 'NovaCart' : p.seller?.storeName || p.seller?.name || 'Unknown seller')

const AdminProducts = () => {
  const { state, dispatch } = useContext(DataContext)
  const { data, loading, error, reload, setData } = useApiData('seller/products')
  const products = useMemo(() => data?.products || [], [data])
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => TABS[tab].match(p) && (!q || [p.title, sellerName(p)].some((v) => v.toLowerCase().includes(q))))
  }, [products, tab, query])

  const update = (id, changes) =>
    setData((d) => ({ ...d, products: d.products.map((p) => (p._id === id ? { ...p, ...changes } : p)) }))

  const confirmDelete = async () => {
    const product = toDelete
    setToDelete(null)
    const res = await deleteData(`seller/products?id=${product._id}`, state.auth.token)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    setData((d) => ({ ...d, products: d.products.filter((p) => p._id !== product._id) }))
    dispatch({ type: 'NOTIFY', payload: { success: res.msg } })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <Head><title>Products | Admin | NovaCart</title></Head>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-[var(--nova-muted)]">Every listing on NovaCart. Sellers manage their own stock; you can remove any listing.</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">
          <PackagePlus size={17} /> Add product
        </Link>
      </div>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs label="Products" value={tab} onChange={setTab}
          tabs={Object.entries(TABS).map(([value, t]) => ({ value, label: t.label, count: products.filter(t.match).length }))} />
        <label className="relative block xl:w-64 xl:shrink-0">
          <span className="sr-only">Search products</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Product or seller"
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
            <li className="hidden grid-cols-[1fr_160px_100px_100px_120px] gap-4 bg-[var(--nova-surface-soft)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--nova-muted)] md:grid">
              <span>Product</span><span>Sold by</span><span>Price</span><span>Stock</span><span className="text-right">Actions</span>
            </li>
            {visible.map((p) => {
              const own = p.ownerType === 'admin'
              const stock = Number(p.inStock) || 0
              return (
                <li key={p._id} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 md:grid-cols-[1fr_160px_100px_100px_120px] md:gap-4 md:px-5">
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images?.[0]?.url || FALLBACK_IMAGE} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--nova-text)]">{p.title}</p>
                      <p className="truncate text-xs text-[var(--nova-muted)]">{p.category?.name || 'Uncategorised'} · {p.sold || 0} sold</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--nova-text)] md:hidden">{sellerName(p)} · {formatPrice(p.price)}</p>
                    </div>
                  </div>
                  <p className="hidden truncate text-sm text-[var(--nova-text)] md:block">{sellerName(p)}</p>
                  <p className="hidden text-sm font-semibold text-[var(--nova-text)] md:block">{formatPrice(p.price)}</p>
                  <div className="order-last col-span-2 flex items-center justify-between md:order-none md:col-span-1 md:block">
                    <span className="text-xs text-[var(--nova-muted)] md:hidden">Stock</span>
                    {own ? (
                      <StockInput key={`${p._id}-${p.inStock}`} product={p} onSaved={(n) => update(p._id, { inStock: n })} />
                    ) : (
                      <span className={`text-sm font-semibold ${stock <= 0 ? 'text-[var(--nova-danger)]' : stock <= 5 ? 'text-[var(--nova-warning)]' : 'text-[var(--nova-text)]'}`}>
                        {stock <= 0 ? 'Out' : stock}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-end gap-1">
                    <Link href={`/products/${p._id}`} target="_blank" aria-label={`View ${p.title} in store`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-text)]"><ExternalLink size={16} /></Link>
                    {own && <Link href={`/admin/products/${p._id}`} aria-label={`Edit ${p.title}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-primary)]"><Pencil size={16} /></Link>}
                    <button type="button" onClick={() => setToDelete(p)} aria-label={`Remove ${p.title}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-danger)]"><Trash2 size={16} /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState title="No products found" description="Try another tab or search." />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={toDelete?.ownerType === 'admin' ? 'Delete this product?' : 'Remove this seller listing?'}
        description={toDelete ? `“${toDelete.title}” (${sellerName(toDelete)}) will be removed from the store. This cannot be undone.` : ''}
        confirmLabel="Remove"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminProducts />
  </AuthGuard>
)

export default Page

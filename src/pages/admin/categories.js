import Head from 'next/head'
import { useContext, useEffect, useMemo, useState } from 'react'
import { FolderTree, Pencil, Plus, Search, Trash2 } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import useApiData from '@/hooks/useApiData'
import { deleteData } from '@/lib/api-client'
import AuthGuard from '../../../components/common/AuthGuard'
import Badge from '../../../components/common/Badge'
import Button from '../../../components/common/Button'
import Skeleton from '../../../components/common/Skeleton'
import EmptyState from '../../../components/common/EmptyState'
import ErrorState from '../../../components/common/ErrorState'
import ConfirmDialog from '../../../components/common/ConfirmDialog'
import CategoryDialog from '../../../components/admin/CategoryDialog'

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)]'

const Tags = ({ category }) => (
  <>
    {category.isActive === false && <Badge>Hidden</Badge>}
    {category.discountActive && category.discountPercent > 0 && <Badge variant="success">{category.discountPercent}% off</Badge>}
  </>
)

const AdminCategories = () => {
  const { state, dispatch } = useContext(DataContext)
  const { data, loading, error, reload } = useApiData('categories')
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState(null) // { category?, parent? }
  const [toDelete, setToDelete] = useState(null)

  const tree = useMemo(() => {
    const all = data?.categories || []
    const q = query.trim().toLowerCase()
    return all
      .filter((c) => !c.parentCategory)
      .map((root) => ({ ...root, children: all.filter((c) => String(c.parentCategory) === String(root._id)) }))
      .filter((root) => !q || root.name.toLowerCase().includes(q) || root.children.some((c) => c.name.toLowerCase().includes(q)))
  }, [data, query])

  // Keep the store's category filters in step with this list.
  useEffect(() => {
    if (data?.categories) dispatch({ type: 'ADD_CATEGORIES', payload: data.categories })
  }, [data, dispatch])

  const refresh = () => {
    setEditor(null)
    reload()
  }

  const remove = async () => {
    const category = toDelete
    setToDelete(null)
    const res = await deleteData(`categories/${category._id}`, state.auth.token)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    dispatch({ type: 'NOTIFY', payload: { success: res.msg || 'Deleted.' } })
    reload()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      <Head><title>Categories | Admin | NovaCart</title></Head>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nova-text)] sm:text-3xl">Categories</h1>
          <p className="mt-1 text-sm text-[var(--nova-muted)]">How products are grouped in the store. Discounts apply to every product inside.</p>
        </div>
        <Button onClick={() => setEditor({})}><Plus size={17} className="mr-1.5" /> New category</Button>
      </div>

      <label className="relative mt-5 block sm:w-72">
        <span className="sr-only">Search categories</span>
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nova-muted)]" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search categories"
          className="h-10 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] pl-9 pr-3 text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-muted)] focus:border-[var(--nova-primary)]" />
      </label>

      <div className="mt-5">
        {error ? (
          <ErrorState description={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
        ) : tree.length ? (
          <ul className="space-y-3">
            {tree.map((root) => (
              <li key={root._id} className="overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
                <div className="flex items-center gap-3 p-4">
                  {root.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={root.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]"><FolderTree size={20} /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-bold text-[var(--nova-text)]">{root.name}</p>
                      <Tags category={root} />
                    </div>
                    <p className="text-xs text-[var(--nova-muted)]">{root.children.length} {root.children.length === 1 ? 'subcategory' : 'subcategories'}</p>
                  </div>
                  <button type="button" onClick={() => setEditor({ category: root })} aria-label={`Edit ${root.name}`} className={`${iconButton} hover:text-[var(--nova-primary)]`}><Pencil size={16} /></button>
                  <button type="button" onClick={() => setToDelete(root)} aria-label={`Delete ${root.name}`} className={`${iconButton} hover:text-[var(--nova-danger)]`}><Trash2 size={16} /></button>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[var(--nova-border)] bg-[var(--nova-surface-soft)] px-4 py-3">
                  {root.children.map((child) => (
                    <span key={child._id} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nova-border)] bg-[var(--nova-surface)] py-1 pl-3 pr-1 text-sm text-[var(--nova-text)]">
                      {child.name}
                      <Tags category={child} />
                      <button type="button" onClick={() => setEditor({ category: child, parent: root })} aria-label={`Edit ${child.name}`} className="rounded-full p-1 text-[var(--nova-muted)] hover:text-[var(--nova-primary)]"><Pencil size={13} /></button>
                      <button type="button" onClick={() => setToDelete(child)} aria-label={`Delete ${child.name}`} className="rounded-full p-1 text-[var(--nova-muted)] hover:text-[var(--nova-danger)]"><Trash2 size={13} /></button>
                    </span>
                  ))}
                  <button type="button" onClick={() => setEditor({ parent: root })} className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--nova-border)] px-3 py-1 text-sm font-semibold text-[var(--nova-primary)] hover:border-[var(--nova-primary)]">
                    <Plus size={14} /> Subcategory
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={query ? 'No matching categories' : 'No categories yet'}
            description={query ? 'Try another search.' : 'Create categories so sellers can file their products.'}
            action={!query && <Button onClick={() => setEditor({})}>New category</Button>}
          />
        )}
      </div>

      <CategoryDialog target={editor} onClose={() => setEditor(null)} onSaved={refresh} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name || 'category'}?`}
        description="This only works when no products or subcategories use it. It cannot be undone."
        confirmLabel="Delete"
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

const Page = () => (
  <AuthGuard roles={['admin']}>
    <AdminCategories />
  </AuthGuard>
)

export default Page

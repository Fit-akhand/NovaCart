import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { postData, putData } from '@/lib/api-client'
import { imageUpload } from '../../utils/imageUpload'
import Button from '../common/Button'

const field = 'h-11 w-full rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] px-4 text-sm text-[var(--nova-text)] outline-none focus:border-[var(--nova-primary)]'

// Create or edit a category / subcategory.
// `target` = { category?: existing, parent?: parent category } or null.
const CategoryDialog = ({ target, onClose, onSaved }) => {
  const { state, dispatch } = useContext(DataContext)
  const editing = target?.category
  const parent = target?.parent
  const [form, setForm] = useState({})
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!target) return undefined
    setFile(null)
    setForm({
      name: editing?.name || '',
      image: editing?.image || '',
      isActive: editing ? editing.isActive !== false : true,
      discountPercent: editing?.discountPercent || 0,
      discountActive: Boolean(editing?.discountActive),
    })
    const onKey = (e) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [target, editing])

  const fileUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])
  useEffect(() => () => fileUrl && URL.revokeObjectURL(fileUrl), [fileUrl])

  if (!target) return null

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const preview = fileUrl || form.image
  const kind = parent || editing?.parentCategory ? 'subcategory' : 'category'

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const discount = Number(form.discountPercent)
    if (!Number.isFinite(discount) || discount < 0 || discount > 90) {
      return dispatch({ type: 'NOTIFY', payload: { error: 'Discount must be between 0 and 90%.' } })
    }
    setBusy(true)
    let image = form.image
    if (file) {
      const media = await imageUpload([file])
      if (!media?.[0]?.url) {
        setBusy(false)
        return dispatch({ type: 'NOTIFY', payload: { error: 'Image upload failed.' } })
      }
      image = media[0].url
    }
    const body = { name: form.name.trim(), image, isActive: form.isActive, discountPercent: discount, discountActive: form.discountActive && discount > 0 }
    const res = editing
      ? await putData(`categories/${editing._id}`, body, state.auth.token)
      : await postData('categories', { ...body, parentCategory: parent?._id || null }, state.auth.token)
    if (res.err) {
      setBusy(false)
      return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    }
    // New categories are created first, then given their discount
    // and visibility (create only takes name, parent and image).
    const created = res.category || res.newCategory
    if (!editing && created?._id && (body.discountPercent || !body.isActive)) {
      await putData(`categories/${created._id}`, body, state.auth.token)
    }
    setBusy(false)
    dispatch({ type: 'NOTIFY', payload: { success: editing ? 'Saved.' : `${kind === 'category' ? 'Category' : 'Subcategory'} created.` } })
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-[1200] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="category-title">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <form onSubmit={submit} className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[var(--nova-surface)] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-3xl sm:pb-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="category-title" className="text-lg font-bold text-[var(--nova-text)]">
              {editing ? `Edit ${kind}` : parent ? 'New subcategory' : 'New category'}
            </h2>
            {parent && <p className="mt-0.5 text-sm text-[var(--nova-muted)]">Inside {parent.name}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)]"><X size={18} /></button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--nova-text)]">Name</span>
            <input autoFocus required maxLength={60} value={form.name || ''} onChange={(e) => set('name', e.target.value)} className={field} />
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-[var(--nova-text)]">Image <span className="font-normal text-[var(--nova-muted)]">(shown on the home page)</span></span>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[var(--nova-border)] p-3 hover:border-[var(--nova-primary)]">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="h-14 w-14 rounded-lg object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[var(--nova-surface-soft)] text-[var(--nova-muted)]"><ImagePlus size={20} /></span>
              )}
              <span className="text-sm font-semibold text-[var(--nova-primary)]">{preview ? 'Change image' : 'Upload image'}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
          </div>

          <div className="grid grid-cols-[1fr_auto] items-end gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-[var(--nova-text)]">Discount %</span>
              <input type="number" min="0" max="90" inputMode="numeric" value={form.discountPercent} onChange={(e) => set('discountPercent', e.target.value)} className={field} />
            </label>
            <label className="flex h-11 items-center gap-2 text-sm text-[var(--nova-text)]">
              <input type="checkbox" checked={form.discountActive || false} onChange={(e) => set('discountActive', e.target.checked)} className="h-4 w-4 accent-[var(--nova-primary)]" />
              Discount on
            </label>
          </div>

          <label className="flex items-start gap-3 rounded-xl bg-[var(--nova-surface-soft)] p-3 text-sm">
            <input type="checkbox" checked={form.isActive || false} onChange={(e) => set('isActive', e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--nova-primary)]" />
            <span>
              <span className="block font-semibold text-[var(--nova-text)]">Visible in the store</span>
              <span className="text-xs text-[var(--nova-muted)]">Hidden categories disappear from filters and the home page.</span>
            </span>
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>{editing ? 'Save changes' : 'Create'}</Button>
        </div>
      </form>
    </div>
  )
}

export default CategoryDialog

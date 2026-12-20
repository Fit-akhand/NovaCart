import { useContext, useState } from 'react'

import { DataContext } from '../../store/GlobalState'
import { patchData } from '@/lib/api-client'

// Inline stock editor: type a number, press Enter or tab away.
const StockInput = ({ product, onSaved }) => {
  const { state, dispatch } = useContext(DataContext)
  const [value, setValue] = useState(String(product.inStock ?? 0))
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const stock = Number(value)
    if (stock === Number(product.inStock)) return
    if (!Number.isInteger(stock) || stock < 0) {
      setValue(String(product.inStock))
      return dispatch({ type: 'NOTIFY', payload: { error: 'Stock must be a whole number.' } })
    }
    setSaving(true)
    const res = await patchData('seller/products', { id: product._id, stock }, state.auth.token)
    setSaving(false)
    if (res.err) {
      setValue(String(product.inStock))
      return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    }
    onSaved(stock)
    dispatch({ type: 'NOTIFY', payload: { success: `Stock for ${product.title} set to ${stock}.` } })
  }

  const n = Number(product.inStock) || 0
  return (
    <label className="inline-flex items-center gap-2">
      <span className="sr-only">Stock for {product.title}</span>
      <input
        type="number"
        min="0"
        inputMode="numeric"
        value={value}
        disabled={saving}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className={`h-9 w-20 rounded-lg border bg-[var(--nova-surface)] px-2 text-sm font-semibold outline-none focus:border-[var(--nova-primary)] ${
          n <= 0 ? 'border-[var(--nova-danger)] text-[var(--nova-danger)]' : n <= 5 ? 'border-[var(--nova-warning)] text-[var(--nova-text)]' : 'border-[var(--nova-border)] text-[var(--nova-text)]'
        }`}
      />
    </label>
  )
}

export default StockInput

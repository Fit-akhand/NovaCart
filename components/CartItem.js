import Link from 'next/link'
import { Minus, Plus, Trash2 } from 'lucide-react'

import { decrease, increase } from '../store/Actions'
import { formatPrice } from '@/lib/formatPrice'
import { FALLBACK_IMAGE } from './product/ProductCard'

// One line in the cart: image, title, unit price, quantity stepper,
// line total and remove (which asks for confirmation via Modal).
const CartItem = ({ item, dispatch, cart }) => {
  const unit = Number(item.discountedPrice ?? item.price) || 0
  const original = Number(item.originalPrice ?? item.price) || unit
  const quantity = Number(item.quantity) || 1
  const stock = Number(item.inStock) || 0
  const atMax = stock > 0 && quantity >= stock

  const remove = () =>
    dispatch({ type: 'ADD_MODAL', payload: [{ data: cart, id: item._id, title: `Remove ${item.title}?`, type: 'ADD_CART' }] })

  return (
    <div className="flex gap-3 px-4 py-4 sm:gap-4 sm:px-6">
      <Link href={`/products/${item._id}`} tabIndex={-1} aria-hidden="true" className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface-soft)] sm:h-24 sm:w-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.images?.[0]?.url || FALLBACK_IMAGE}
          alt=""
          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/products/${item._id}`} className="line-clamp-2 text-sm font-semibold text-[var(--nova-text)] hover:text-[var(--nova-primary)] sm:text-base">
            {item.title}
          </Link>
          <button type="button" onClick={remove} aria-label={`Remove ${item.title} from cart`} className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:bg-[var(--nova-surface-soft)] hover:text-[var(--nova-danger)]">
            <Trash2 size={16} />
          </button>
        </div>

        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold text-[var(--nova-text)]">{formatPrice(unit)}</span>
          {original > unit && <s className="text-xs text-[var(--nova-muted)]">{formatPrice(original)}</s>}
          {Number(item.discountPercent) > 0 && <span className="text-xs font-semibold text-[var(--nova-success)]">{item.discountPercent}% off</span>}
        </p>
        {stock <= 0 ? (
          <p className="mt-0.5 text-xs font-semibold text-[var(--nova-danger)]">Out of stock: remove to check out</p>
        ) : stock <= 5 ? (
          <p className="mt-0.5 text-xs font-semibold text-[var(--nova-warning)]">Only {stock} left</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="inline-flex items-center rounded-xl border border-[var(--nova-border)]" role="group" aria-label={`Quantity of ${item.title}`}>
            <button type="button" onClick={() => dispatch(decrease(item, cart))} disabled={quantity <= 1} aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center text-[var(--nova-text)] disabled:opacity-40"><Minus size={15} /></button>
            <span className="w-8 text-center text-sm font-semibold text-[var(--nova-text)]" aria-live="polite">{quantity}</span>
            <button type="button" onClick={() => dispatch(increase(item, cart))} disabled={atMax} aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center text-[var(--nova-text)] disabled:opacity-40"><Plus size={15} /></button>
          </div>
          <span className="text-sm font-bold text-[var(--nova-text)] sm:text-base">{formatPrice(unit * quantity)}</span>
        </div>
      </div>
    </div>
  )
}

export default CartItem

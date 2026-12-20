import Link from 'next/link'
import { useContext } from 'react'
import { Minus, Plus, ShoppingCart } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { addToCart, increase, decrease } from '../../store/Actions'
import { formatPrice } from '@/lib/formatPrice'

export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="%23ede9fe"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%237c3aed" font-family="sans-serif" font-size="16">No image</text></svg>'

// Shared price helpers so card, detail page and cart agree.
export const getPricing = (product) => {
  const discount = Number(product?.discountPercent) || 0
  const original = Number(product?.originalPrice ?? product?.price) || 0
  const price = discount > 0 ? Number(product?.discountedPrice) || original : original
  return { price, original, discount }
}

const ProductCard = ({ product }) => {
  const { state, dispatch } = useContext(DataContext)
  const { cart = [] } = state

  const href = `/products/${product._id}`
  const image = product?.images?.[0]?.url || FALLBACK_IMAGE
  const { price, original, discount } = getPricing(product)
  const stock = Number(product?.inStock) || 0
  const soldOut = stock <= 0
  const lowStock = !soldOut && stock <= 5

  const cartItem = cart.find((item) => String(item._id) === String(product._id))
  const quantity = Number(cartItem?.quantity) || 0

  const stepButton =
    'flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nova-text)] transition-colors hover:bg-[var(--nova-surface)] disabled:opacity-40'

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] transition-shadow hover:shadow-[var(--shadow-md)]">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-[var(--nova-surface-soft)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={product.title}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${soldOut ? 'opacity-50' : ''}`}
        />
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--nova-success)] shadow-sm px-2 py-1 text-[11px] font-bold text-white">
            {discount}% off
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-x-2 bottom-2 rounded-lg bg-[var(--nova-surface)] py-1.5 text-center text-xs font-semibold text-[var(--nova-text)]">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {product?.category?.name && (
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--nova-muted)]">
            {product.category.name}
          </p>
        )}

        <Link href={href} className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-[var(--nova-text)] hover:text-[var(--nova-primary)]">
          {product.title}
        </Link>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-bold text-[var(--nova-text)]">{formatPrice(price)}</span>
          {discount > 0 && (
            <span className="text-xs text-[var(--nova-muted)] line-through">{formatPrice(original)}</span>
          )}
        </div>

        {lowStock && (
          <p className="mt-1 text-xs font-medium text-[var(--nova-warning)]">Only {stock} left</p>
        )}

        <div className="mt-auto pt-3">
          {quantity > 0 ? (
            <div className="flex h-10 items-center justify-between rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface-soft)] px-0.5">
              <button
                type="button"
                aria-label={`Remove one ${product.title}`}
                onClick={() => dispatch(decrease(product, cart))}
                className={stepButton}
              >
                <Minus size={15} />
              </button>
              <span className="text-sm font-semibold" aria-live="polite">{quantity} in cart</span>
              <button
                type="button"
                aria-label={`Add one more ${product.title}`}
                disabled={quantity >= stock}
                onClick={() => dispatch(increase(product, cart))}
                className={stepButton}
              >
                <Plus size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={soldOut}
              onClick={() => dispatch(addToCart(product, cart))}
              aria-label={soldOut ? `${product.title} is sold out` : `Add ${product.title} to cart`}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nova-primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--nova-primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--nova-surface-soft)] disabled:text-[var(--nova-muted)]"
            >
              <ShoppingCart size={15} aria-hidden="true" />
              {soldOut ? 'Sold out' : 'Add to cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProductCard

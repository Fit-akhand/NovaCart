import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { ChevronRight, Minus, Plus, ShieldCheck, ShoppingCart, Store, Truck, Zap } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import { addToCart, updateItem } from '../../../store/Actions'
import { getData } from '@/lib/api-client'
import { formatPrice } from '@/lib/formatPrice'
import { baseUrlFromReq, fetchProducts } from '../../../utils/catalog'
import Container from '../../../components/common/Container'
import ProductGallery from '../../../components/product/ProductGallery'
import ProductRail from '../../../components/home/ProductRail'
import { getPricing } from '../../../components/product/ProductCard'

const ProductDetail = ({ product, related }) => {
  const router = useRouter()
  const { state, dispatch } = useContext(DataContext)
  const { cart = [] } = state

  const [quantity, setQuantity] = useState(1)
  useEffect(() => setQuantity(1), [product._id])

  const { price, original, discount } = getPricing(product)
  const stock = Number(product.inStock) || 0
  const soldOut = stock <= 0
  const cartItem = cart.find((item) => String(item._id) === String(product._id))
  const inCart = Number(cartItem?.quantity) || 0
  const canAdd = Math.max(0, stock - inCart)

  const category = product.category && typeof product.category === 'object' ? product.category : null
  const subcategory = product.subcategory && typeof product.subcategory === 'object' ? product.subcategory : null

  const add = () => {
    if (soldOut || canAdd <= 0) return false
    const qty = Math.min(quantity, canAdd)
    dispatch(
      cartItem
        ? updateItem(product._id, cart, inCart + qty)
        : addToCart({ ...product, quantity: qty }, cart)
    )
    dispatch({ type: 'NOTIFY', payload: { success: `Added ${qty} to your cart.` } })
    setQuantity(1)
    return true
  }

  const buyNow = () => {
    if (inCart > 0 || add()) router.push('/cart')
  }

  const stockLine = soldOut
    ? { text: 'Out of stock', cls: 'text-[var(--nova-danger)]' }
    : stock <= 5
      ? { text: `Only ${stock} left in stock`, cls: 'text-[var(--nova-warning)]' }
      : { text: 'In stock', cls: 'text-[var(--nova-success)]' }

  const actions = (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={add}
        disabled={soldOut || canAdd <= 0}
        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--nova-primary)] bg-[var(--nova-surface)] text-sm font-semibold text-[var(--nova-primary)] transition-colors hover:bg-[var(--nova-lavender-soft)] disabled:cursor-not-allowed disabled:border-[var(--nova-border)] disabled:text-[var(--nova-muted)]"
      >
        <ShoppingCart size={17} /> {canAdd <= 0 && !soldOut ? 'Max in cart' : 'Add to cart'}
      </button>
      <button
        type="button"
        onClick={buyNow}
        disabled={soldOut}
        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--nova-primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--nova-primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--nova-surface-soft)] disabled:text-[var(--nova-muted)]"
      >
        <Zap size={17} /> Buy now
      </button>
    </div>
  )

  return (
    <>
      <Head>
        <title>{`${product.title} | NovaCart`}</title>
        <meta name="description" content={(product.description || '').slice(0, 160)} />
      </Head>

      <div className="bg-[var(--nova-bg)] pb-32 pt-4 md:pb-12 sm:pt-6">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4 hidden text-sm text-[var(--nova-muted)] md:block">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-[var(--nova-primary)]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li><Link href="/products" className="hover:text-[var(--nova-primary)]">Shop</Link></li>
              {category && (
                <>
                  <li aria-hidden="true"><ChevronRight size={14} /></li>
                  <li><Link href={`/products?category=${category._id}`} className="hover:text-[var(--nova-primary)]">{category.name}</Link></li>
                </>
              )}
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li aria-current="page" className="max-w-[240px] truncate font-medium text-[var(--nova-text)]">{product.title}</li>
            </ol>
          </nav>

          <div className="grid gap-6 md:grid-cols-2 md:gap-10 lg:gap-14">
            <ProductGallery images={product.images} title={product.title} />

            <div className="min-w-0">
              {category && (
                <Link href={`/products?category=${category._id}`} className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--nova-primary)]">
                  {subcategory ? `${category.name} · ${subcategory.name}` : category.name}
                </Link>
              )}
              <h1 className="mt-2 text-2xl font-bold leading-tight text-[var(--nova-text)] sm:text-3xl">{product.title}</h1>

              {product.seller?.name && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--nova-muted)]">
                  <Store size={15} /> Sold by <span className="font-semibold text-[var(--nova-text)]">{product.seller.name}</span>
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-3xl font-bold text-[var(--nova-text)]">{formatPrice(price)}</span>
                {discount > 0 && (
                  <>
                    <span className="text-base text-[var(--nova-muted)] line-through">{formatPrice(original)}</span>
                    <span className="rounded-full bg-[var(--nova-primary)] px-2.5 py-1 text-xs font-bold text-white">{discount}% off</span>
                  </>
                )}
              </div>
              {discount > 0 && (
                <p className="mt-1 text-sm font-medium text-[var(--nova-success)]">You save {formatPrice(original - price)}</p>
              )}
              <p className="mt-1 text-xs text-[var(--nova-muted)]">Inclusive of all taxes</p>

              <p className={`mt-5 text-sm font-semibold ${stockLine.cls}`}>{stockLine.text}</p>
              {inCart > 0 && (
                <p className="mt-1 text-sm text-[var(--nova-muted)]">
                  {inCart} already in your <Link href="/cart" className="font-semibold text-[var(--nova-primary)] hover:underline">cart</Link>
                </p>
              )}

              {!soldOut && canAdd > 0 && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm font-medium text-[var(--nova-text)]">Quantity</span>
                  <div className="flex h-10 items-center rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)]">
                    <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)} className="flex h-10 w-10 items-center justify-center disabled:opacity-40">
                      <Minus size={15} />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
                    <button type="button" aria-label="Increase quantity" disabled={quantity >= canAdd} onClick={() => setQuantity((q) => q + 1)} className="flex h-10 w-10 items-center justify-center disabled:opacity-40">
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 hidden md:block">{actions}</div>

              <ul className="mt-6 grid gap-3 rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-4 text-sm sm:grid-cols-2">
                <li className="flex items-center gap-2.5 text-[var(--nova-text)]"><ShieldCheck size={17} className="text-[var(--nova-primary)]" /> Secure Razorpay payment</li>
                <li className="flex items-center gap-2.5 text-[var(--nova-text)]"><Truck size={17} className="text-[var(--nova-primary)]" /> Track every step of delivery</li>
              </ul>

              {product.description && (
                <section className="mt-8">
                  <h2 className="text-base font-bold text-[var(--nova-text)]">About this product</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[var(--nova-muted)]">{product.description}</p>
                </section>
              )}
              {product.content && (
                <section className="mt-6">
                  <h2 className="text-base font-bold text-[var(--nova-text)]">Details</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[var(--nova-muted)]">{product.content}</p>
                </section>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-12 sm:mt-16">
              <ProductRail id="related" title="You may also like" href={category ? `/products?category=${category._id}` : '/products'} products={related} />
            </div>
          )}
        </Container>
      </div>

      {/* Phone action bar, sits just above the bottom tab bar. */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-[990] border-t border-[var(--nova-border)] bg-[var(--nova-surface)] p-3 md:hidden">
        {actions}
      </div>
    </>
  )
}

export async function getServerSideProps({ params, req }) {
  const baseUrl = baseUrlFromReq(req)
  const res = await getData(`product/${encodeURIComponent(params.id)}`, '', baseUrl).catch(() => null)

  if (!res?.product) return { notFound: true }

  const product = res.product
  const categoryId = product.category?._id || product.category
  let related = []

  if (categoryId) {
    const more = await fetchProducts({ category: String(categoryId), limit: 9 }, baseUrl)
    related = more.products.filter((p) => p._id !== product._id).slice(0, 8)
  }

  return { props: { product, related } }
}

export default ProductDetail

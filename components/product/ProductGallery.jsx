import { useRef, useState } from 'react'
import { FALLBACK_IMAGE } from './ProductCard'

// Phones: swipeable full-width images with dots.
// Desktop: main image plus a thumbnail strip.
const ProductGallery = ({ images = [], title = 'Product' }) => {
  const list = (Array.isArray(images) ? images : []).filter((img) => img?.url)
  const shots = list.length ? list : [{ url: FALLBACK_IMAGE }]
  const [active, setActive] = useState(0)
  const scroller = useRef(null)

  const onScroll = () => {
    const el = scroller.current
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth))
  }

  const fallback = (e) => { e.currentTarget.src = FALLBACK_IMAGE }

  return (
    <div className="min-w-0">
      {/* Mobile swipe */}
      <div className="md:hidden">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="-mx-4 flex snap-x snap-mandatory overflow-x-auto bg-[var(--nova-surface-soft)] [scrollbar-width:none]"
        >
          {shots.map((img, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={img.public_id || img.url || i}
              src={img.url}
              alt={i === 0 ? title : `${title}, image ${i + 1}`}
              onError={fallback}
              className="aspect-square w-full shrink-0 snap-center object-contain"
            />
          ))}
        </div>
        {shots.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
            {shots.map((img, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-[var(--nova-primary)]' : 'w-1.5 bg-[var(--nova-border)]'}`} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden gap-4 md:flex">
        {shots.length > 1 && (
          <ul className="flex w-20 shrink-0 flex-col gap-3">
            {shots.map((img, i) => (
              <li key={img.public_id || img.url || i}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === active}
                  className={`block aspect-square w-full overflow-hidden rounded-xl border-2 bg-[var(--nova-surface-soft)] ${i === active ? 'border-[var(--nova-primary)]' : 'border-transparent hover:border-[var(--nova-border)]'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" onError={fallback} className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="aspect-square min-w-0 flex-1 overflow-hidden rounded-3xl border border-[var(--nova-border)] bg-[var(--nova-surface-soft)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shots[active]?.url} alt={title} onError={fallback} className="h-full w-full object-contain" />
        </div>
      </div>
    </div>
  )
}

export default ProductGallery

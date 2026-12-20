import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

const Fallback = () => (
  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#8b5cf6] px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-14 lg:py-20">
    <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">NovaCart marketplace</p>
    <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
      Everyday products from sellers you can trust.
    </h1>
    <p className="mt-4 max-w-md text-sm text-white/80 sm:text-base">
      Secure Razorpay checkout and order tracking from cart to doorstep.
    </p>
    <div className="mt-7 flex flex-wrap gap-3">
      <Link href="/products" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#5b21b6] hover:bg-white/90">
        Start shopping <ArrowRight size={16} />
      </Link>
      <Link href="/deals" className="inline-flex h-11 items-center rounded-xl border border-white/40 px-5 text-sm font-semibold text-white hover:bg-white/10">
        Today&apos;s deals
      </Link>
    </div>
  </div>
)

// Admin-managed banners, auto-advancing every 6s (paused on hover).
const HeroCarousel = ({ heroes = [] }) => {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = heroes.length

  useEffect(() => {
    if (count <= 1 || paused) return undefined
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 6000)
    return () => clearInterval(timer)
  }, [count, paused])

  if (count === 0) return <Fallback />

  const go = (step) => setIndex((i) => (i + step + count) % count)
  const hero = heroes[index]

  return (
    <div
      className="relative overflow-hidden rounded-3xl bg-[var(--nova-surface-soft)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="relative aspect-[4/5] sm:aspect-[16/7] lg:aspect-[16/6]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hero.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent sm:bg-gradient-to-r sm:from-black/65 sm:via-black/25" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:inset-y-0 sm:flex sm:max-w-xl sm:flex-col sm:justify-center sm:p-10 lg:p-14">
          {hero.title && <h1 className="text-2xl font-bold leading-tight sm:text-4xl">{hero.title}</h1>}
          {hero.subtitle && <p className="mt-3 text-sm text-white/85 sm:text-base">{hero.subtitle}</p>}
          {hero.buttonLink && (
            <Link
              href={hero.buttonLink}
              className="mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#5b21b6] hover:bg-white/90"
            >
              {hero.buttonText || 'Shop now'} <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous banner"
            className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-900 hover:bg-white sm:flex">
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next banner"
            className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-900 hover:bg-white sm:flex">
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-3 right-4 flex gap-1.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
            {heroes.map((h, i) => (
              <button
                key={h._id || i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show banner ${i + 1}`}
                aria-current={i === index}
                className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default HeroCarousel

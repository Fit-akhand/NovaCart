import Link from 'next/link'
import { LayoutGrid } from 'lucide-react'

import SectionHeader from './SectionHeader'

// Top-level categories as round tiles; scrolls sideways on phones.
const CategoryRail = ({ categories = [] }) => {
  const roots = categories.filter((c) => !c.parentCategory && c.isActive !== false)
  if (roots.length === 0) return null

  return (
    <section aria-labelledby="home-categories">
      <SectionHeader id="home-categories" title="Shop by category" href="/products" linkLabel="All products" />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-0 md:grid-cols-6 lg:grid-cols-8">
        {roots.map((category) => (
          <li key={category._id} className="w-[84px] shrink-0 snap-start sm:w-auto">
            <Link href={`/products?category=${category._id}`} className="group flex flex-col items-center gap-2 text-center">
              <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] transition-colors group-hover:border-[var(--nova-violet-light)]">
                {category.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={category.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <LayoutGrid size={24} className="text-[var(--nova-primary)]" />
                )}
              </span>
              <span className="line-clamp-2 text-xs font-semibold text-[var(--nova-text)] group-hover:text-[var(--nova-primary)]">
                {category.name}
              </span>
              {category.discountActive && category.discountPercent > 0 && (
                <span className="-mt-1 text-[11px] font-bold text-[var(--nova-success)]">Up to {category.discountPercent}% off</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CategoryRail

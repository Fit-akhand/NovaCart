import ProductCard from '../product/ProductCard'
import SectionHeader from './SectionHeader'

// A titled row of products: swipeable on phones, a grid from md up.
const ProductRail = ({ id, title, subtitle, href, products = [] }) => {
  if (products.length === 0) return null

  return (
    <section aria-labelledby={id}>
      <SectionHeader id={id} title={title} subtitle={subtitle} href={href} />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 xl:grid-cols-4">
        {products.map((product) => (
          <li key={product._id} className="w-[46%] min-w-[160px] shrink-0 snap-start md:w-auto md:min-w-0">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ProductRail

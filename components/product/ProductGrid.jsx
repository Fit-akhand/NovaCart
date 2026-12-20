import ProductCard from './ProductCard'

// 2 columns on phones, up to 4 on wide screens.
const ProductGrid = ({ products = [], className = '' }) => (
  <ul className={`grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 ${className}`}>
    {products.map((product) => (
      <li key={product._id} className="min-w-0">
        <ProductCard product={product} />
      </li>
    ))}
  </ul>
)

export default ProductGrid

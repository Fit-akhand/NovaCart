import { getData } from '@/lib/api-client'

// Base URL for server-side calls to our own API, taken from the
// incoming request so it works locally and on any deployment.
export const baseUrlFromReq = (req) => {
  const protocol = req?.headers?.['x-forwarded-proto'] || 'http'
  return req?.headers?.host ? `${protocol}://${req.headers.host}` : null
}

// Allowed sort values -> API sort strings. Anything else = newest.
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest', api: '-createdAt' },
  { value: 'popular', label: 'Best selling', api: '-sold' },
  { value: 'price-asc', label: 'Price: low to high', api: 'price' },
  { value: 'price-desc', label: 'Price: high to low', api: '-price' },
]

export const PAGE_SIZE = 12

export async function fetchProducts(
  { category, subcategory, search, sort, deals, page = 1, limit = PAGE_SIZE } = {},
  baseUrl = null
) {
  const params = new URLSearchParams({
    page: String(Math.max(1, Number(page) || 1)),
    limit: String(limit),
    category: category || 'all',
    subcategory: subcategory || 'all',
    title: search || 'all',
    sort: (SORT_OPTIONS.find((o) => o.value === sort) || SORT_OPTIONS[0]).api,
  })
  if (deals) params.set('deals', 'true')

  try {
    const res = await getData(`product?${params}`, '', baseUrl)
    return {
      products: Array.isArray(res?.products) ? res.products : [],
      total: Number(res?.result) || 0,
    }
  } catch (error) {
    console.error('Catalog fetch failed:', error)
    return { products: [], total: 0 }
  }
}

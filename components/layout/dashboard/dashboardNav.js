import {
  FolderTree,
  Images,
  LayoutDashboard,
  Package,
  PackagePlus,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react'

// One config per dashboard area. Each has its sidebar groups and a
// PAGES map (route -> title + logical parent) for the back bar and
// breadcrumbs. `exact` items only match their own path so the
// dashboard link is not highlighted on every sub-page.
export const DASHBOARDS = {
  admin: {
    label: 'Admin',
    home: '/admin',
    footer: 'Platform administration',
    nav: [
      {
        group: 'Overview',
        items: [
          { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        ],
      },
      {
        group: 'Sales',
        items: [
          { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
        ],
      },
      {
        group: 'People',
        items: [
          { href: '/admin/sellers', label: 'Sellers', icon: Store },
          { href: '/admin/users', label: 'Users', icon: Users },
        ],
      },
      {
        group: 'Catalog',
        items: [
          { href: '/admin/products', label: 'Products', icon: Package },
          { href: '/admin/categories', label: 'Categories', icon: FolderTree },
          { href: '/admin/banners', label: 'Home banners', icon: Images },
        ],
      },
    ],
    pages: {
      '/admin': { title: 'Dashboard' },
      '/admin/products': { title: 'Products', parent: '/admin' },
      '/admin/products/new': { title: 'New product', parent: '/admin/products' },
      '/admin/products/[id]': { title: 'Edit product', parent: '/admin/products' },
      '/admin/categories': { title: 'Categories', parent: '/admin' },
      '/admin/banners': { title: 'Home banners', parent: '/admin' },
      '/admin/orders': { title: 'Orders', parent: '/admin' },
      '/admin/orders/[id]': { title: 'Order', parent: '/admin/orders' },
      '/admin/sellers': { title: 'Sellers', parent: '/admin' },
      '/admin/users': { title: 'Users', parent: '/admin' },
      '/admin/users/[id]': { title: 'User', parent: '/admin/users' },
    },
  },

  seller: {
    label: 'Seller',
    home: '/seller',
    footer: 'Seller Center',
    nav: [
      {
        group: 'Overview',
        items: [
          { href: '/seller', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        ],
      },
      {
        group: 'Sell',
        items: [
          { href: '/seller/orders', label: 'Orders', icon: ShoppingBag },
          { href: '/seller/products', label: 'Products', icon: Package, exact: true },
          { href: '/seller/products/new', label: 'Add product', icon: PackagePlus, exact: true },
        ],
      },
    ],
    pages: {
      '/seller': { title: 'Dashboard' },
      '/seller/orders': { title: 'Orders', parent: '/seller' },
      '/seller/orders/[id]': { title: 'Order', parent: '/seller/orders' },
      '/seller/products': { title: 'Products', parent: '/seller' },
      '/seller/products/new': { title: 'Add product', parent: '/seller/products' },
      '/seller/products/[id]': { title: 'Edit product', parent: '/seller/products' },
    },
  },
}

// Public pages under /seller that are not part of the dashboard.
const SELLER_PUBLIC = ['/seller/join', '/seller/signin']

export const getDashboardArea = (pathname) => {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin'
  if (SELLER_PUBLIC.includes(pathname)) return null
  if (pathname === '/seller' || pathname.startsWith('/seller/')) return 'seller'
  return null
}

export const isNavActive = (item, pathname) =>
  item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`)

export const getBreadcrumbs = (area, pathname) => {
  const { pages, home } = DASHBOARDS[area]
  const trail = []
  let current = pathname

  while (current && pages[current]) {
    trail.unshift({ href: current, title: pages[current].title })
    current = pages[current].parent
  }

  if (trail[0]?.href !== home) {
    trail.unshift({ href: home, title: pages[home].title })
  }

  return trail
}

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  User,
  Users,
} from 'lucide-react'

// Browse links: the same for everyone, always in the main bar.
export const MAIN_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/deals', label: 'Deals' },
]

// Account menu entries depend on the role, so customers never
// see seller/admin links that would only bounce them away.
export const getAccountLinks = (role) => {
  if (role === 'admin') {
    return [
      { href: '/admin', label: 'Admin dashboard', icon: LayoutDashboard },
      { href: '/admin/users', label: 'Users & sellers', icon: Users },
      { href: '/account', label: 'My account', icon: User },
    ]
  }

  if (role === 'seller') {
    return [
      { href: '/seller', label: 'Seller dashboard', icon: Store },
      { href: '/seller/orders', label: 'Orders to fulfil', icon: ShoppingBag },
      { href: '/seller/products', label: 'My products', icon: Package },
      { href: '/account', label: 'My account', icon: User },
    ]
  }

  return [
    { href: '/account/orders', label: 'My orders', icon: Package },
    { href: '/account', label: 'My account', icon: User },
  ]
}

export const getMainLinks = () => MAIN_LINKS

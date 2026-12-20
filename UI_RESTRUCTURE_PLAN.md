# NovaCart UI/UX restructure v2

Goal: a real-world, role-based marketplace with one clear job per role, a clean
purple design and a mobile-first layout. Rebuilt in place on the Pages Router,
in phases; the app keeps working after every phase.

## Decisions (agreed)
- **Routes:** one area per role. Store `/`, customer `/account/*`,
  seller `/seller/*`, super admin `/admin/*`. Old URLs redirect.
- **Sellers:** sign up -> `pending` until the super admin approves.
  Approved sellers' products go live immediately.
- **Fulfilment:** sellers move their own items through
  Placed -> Packed -> Shipped -> Delivered; the super admin sees every order
  and can step in or cancel. Customers see a status timeline.
- **Mobile:** customers get a bottom tab bar (Home, Categories, Search, Cart,
  Account). Sellers and admins get a slide-out sidebar.
- **Look:** keep the NovaCart violet brand and dark mode.

## Who does what

| Role | Main jobs | Cannot |
|------|-----------|--------|
| Guest | Browse, search, filter, view product, add to cart | Check out (asked to sign in) |
| Customer | Check out, pay, track orders, manage addresses and profile | See seller or admin areas |
| Seller | Manage own products and stock, fulfil own order items, see own sales | See other sellers, manage categories or users |
| Super admin | Approve sellers, manage users, categories, banners, see all orders and products, step in on orders | Buy as a customer (admin account is for running the store) |

## Site map

```
Store (everyone)
  /                      Home: hero banners, categories, deals, best sellers
  /products              Browse + search + filters (?q=&category=&sort=)
  /products/[id]         Product detail
  /cart                  Cart -> Delivery -> Payment
  /signin  /register     Customer auth
  /seller/join           Seller sign-up (becomes pending)

Customer  /account
  /account               Overview: recent orders, quick links
  /account/orders        Order list
  /account/orders/[id]   Order detail + status timeline
  /account/addresses     Saved addresses
  /account/profile       Name, phone, password

Seller  /seller
  /seller                Dashboard: today's orders to ship, low stock, sales
  /seller/orders         Orders containing my items; update item status
  /seller/products       My products
  /seller/products/new   Add product
  /seller/products/[id]  Edit product
  /seller/profile        Store name, contact details
  /seller/pending        Shown while the account awaits approval

Super admin  /admin
  /admin                 Dashboard: revenue, orders, pending sellers, alerts
  /admin/sellers         Seller applications: approve / reject / suspend
  /admin/users           All users
  /admin/users/[id]      User detail
  /admin/orders          All orders, filter by status, step in / cancel
  /admin/orders/[id]     Order detail
  /admin/products        All products
  /admin/categories      Categories + subcategories + discounts
  /admin/banners         Home hero banners
```

## Key flows
1. **Buy:** Home/Search -> Product -> Add to cart -> Cart -> Sign in if needed
   -> Delivery -> Pay (Razorpay) -> Order confirmation -> /account/orders/[id].
2. **Become a seller:** /seller/join -> pending screen -> admin approves on
   /admin/sellers -> seller dashboard unlocks.
3. **Fulfil:** seller dashboard "To ship" -> mark Packed -> Shipped (tracking
   note) -> Delivered. Customer timeline updates.
4. **Step in:** admin opens /admin/orders/[id] -> override status or cancel.

## Data changes needed
- `user.sellerStatus`: `pending | approved | rejected | suspended`,
  plus `storeName`. Existing sellers become `approved`.
- Order item status in each `cart[]` entry:
  `placed | packed | shipped | delivered | cancelled`, with a
  `statusHistory` of `{ status, at, by, note }`. Order status is derived
  from its items. Old `delivered: true` orders map to `delivered`.
- New APIs: seller approval, item status update (seller: own items only;
  admin: any), order cancel (admin).

## Design system
- Tokens: existing `--nova-*` colours; 4/8px spacing; radius 12/16px;
  one font scale (12/14/16/20/24/32).
- Components: Button, Input/Select/Textarea, Card, PageHeader, Badge,
  StatusBadge, Table (stacks into cards on mobile), EmptyState, Skeleton,
  Tabs, Drawer, Dialog, Timeline, StatCard.
- Shells: `StoreLayout` (header + bottom tabs on mobile),
  `AccountLayout` (side nav on desktop, tabs on mobile),
  `DashboardLayout` (sidebar + top bar, shared by seller and admin with
  role-specific nav).

## Phases
1. **Foundation (done):** pages moved to `/account`, `/seller/*`, `/admin/*`
   with redirects from old URLs; route guard moved to `src/proxy.js` (the old
   root `middleware.js` never ran because pages live in `src/`); shared
   `DashboardLayout` for seller + admin; mobile bottom tab bar; StatusBadge,
   StatCard, Skeleton, Tabs, Timeline. AccountLayout comes with phase 3.
2. **Store (done):** new home (banners, categories, deals, best sellers, new
   arrivals, seller CTA; 24 products instead of 1,000), product list with URL
   filters + mobile filter sheet + load more, product detail (gallery, seller,
   discount, buy now, phone action bar), deals page. Shared `utils/catalog.js`
   and `utils/productPricing.js`; single-product API now applies discounts;
   search text is regex-escaped.
3. **Customer account (done):** `AccountLayout` (side nav / phone tabs),
   overview with stats + recent orders, orders list with status tabs and
   search, order detail with timeline, addresses, profile & security.
   Password change now actually works and requires the current password;
   AuthGuard waits for the session check instead of bouncing to sign-in.
4. **Seller (done):** `/seller/join` asks for a store name (no secret code)
   and creates a `pending` seller; until approved every `/seller` page shows
   a status screen and seller APIs return 403. Existing sellers without a
   status count as approved. Dashboard (to ship, in transit, sales, low
   stock), orders with tabs and `/seller/orders/[id]` (Packed → Shipped →
   Delivered with an optional note such as tracking), products with inline
   stock editing. Data: `user.sellerStatus/storeName/sellerNote`,
   `order.status`, per-item `status` + `statusHistory`. APIs:
   `PATCH /api/order/status/:id`, `/api/seller/orders`,
   `PATCH /api/admin/sellers/:id` (UI comes in phase 5). Customers see the
   timeline, per-item status for multi-seller orders and seller notes; the
   super admin can move any order forward or cancel it (stock is returned).
   `SELLER_REGISTRATION_CODE` in `.env` is no longer used.
5. **Super admin (done):** dashboard (revenue, orders, sellers,
   customers, 14-day sales chart, "needs attention" queue for seller
   applications, orders not shipped in 3+ days, flagged paid orders and
   out-of-stock products), `/admin/sellers` (approve / reject / suspend /
   reinstate with a reason the seller sees), `/admin/orders` (status tabs,
   search by order number or customer, pages) and `/admin/orders/[id]`
   (items grouped by seller, step in or cancel), users list + detail
   (orders, spend, role change, delete), products (every listing with its
   seller; remove any, restock NovaCart's own), categories rebuilt as a
   list with an edit dialog. APIs: `/api/admin/dashboard`,
   `/api/admin/sellers`, `/api/admin/orders[/id]`, `GET /api/user/:id`.
   Safety: nobody can change or delete themselves or the root admin,
   sellers with products can't be deleted, seller roles are managed from
   Sellers. Banners page kept as is.
6. **Polish (done):** one `AuthLayout` + `PasswordInput` for sign in,
   register, seller sign in and seller join (about 2,800 lines down to
   about 350); sign-in sends each role to its home and blocks open
   redirects in `returnUrl` (`src/lib/safeRedirect.js`); seller sign-in
   clears the session when a non-seller tries it; custom 404 and 500
   pages; compact cart rows (fixes the line total, which showed the unit
   price); role-aware product editor heading; logo gradient ids made
   unique (logos went blank next to a hidden copy); skip-to-content link,
   one `<main>` per page, named "Add … to cart" and image links, labelled
   file inputs, no buttons nested in links. Every page was checked for
   missing alt text, unnamed controls, unlabelled fields, duplicate ids
   and heading count. Removed: Pagination, PageHeader, product/profile/
   products_manager CSS, unused public images, dead Modal branches and
   the seller-code field.

## Left for later
- `MIGRATION_PLAN.md` describes the old Next 10 setup and is out of date.
- `public/logo/*.png.png` are unused (the logo is now an SVG component).
- The banners page (about 1,850 lines) works but could be slimmed like
  categories.
- No ESLint config: Next 16 dropped `next lint`; add `eslint.config.mjs`
  with `eslint-config-next` to lint in CI.

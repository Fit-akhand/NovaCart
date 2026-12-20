import connectDB from '../../../../utils/connectDB'
import { CONFIRMED_ORDERS } from '../../../../utils/orderFilters'
import Products from '../../../../models/productModel'
import Orders from '../../../../models/orderModel'
import auth, { isSeller } from '../../../../middleware/auth'
import { toSellerOrder } from '../../../../utils/sellerOrders'

connectDB()

const LOW_STOCK = 5

// GET /api/seller/dashboard -> everything the seller home needs:
// what to ship today, low stock, and sales totals.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSeller(result)) return res.status(403).json({ err: 'Approved seller account required.' })

        const products = await Products.find({ seller: result.id })
            .select('title price inStock sold images createdAt')
            .sort('-createdAt')
            .lean()

        const ids = products.map((p) => p._id)
        const idSet = new Set(ids.map(String))

        const orders = ids.length
            ? (
                  await Orders.find({ ...CONFIRMED_ORDERS, paid: true, 'cart._id': { $in: ids } })
                      .populate('user', 'name email')
                      .sort('-createdAt')
                      .lean()
              ).map((order) => toSellerOrder(order, idSet))
            : []

        const live = orders.filter((o) => o.status !== 'cancelled')
        const toShip = live.filter((o) => ['placed', 'packed'].includes(o.status))
        const inTransit = live.filter((o) => o.status === 'shipped')
        const revenue = live.reduce((sum, o) => sum + o.sellerTotal, 0)
        const unitsSold = live.reduce(
            (sum, o) => sum + o.cart.filter((i) => i.status !== 'cancelled').reduce((n, i) => n + (Number(i.quantity) || 1), 0),
            0
        )

        // Last 30 days of revenue for the trend line.
        const since = Date.now() - 30 * 864e5
        const revenue30 = live
            .filter((o) => new Date(o.createdAt).getTime() >= since)
            .reduce((sum, o) => sum + o.sellerTotal, 0)

        return res.json({
            stats: {
                revenue: Math.round(revenue * 100) / 100,
                revenue30: Math.round(revenue30 * 100) / 100,
                orders: live.length,
                toShip: toShip.length,
                inTransit: inTransit.length,
                products: products.length,
                outOfStock: products.filter((p) => (Number(p.inStock) || 0) <= 0).length,
                unitsSold,
            },
            toShip: toShip.slice(0, 5),
            recentOrders: orders.slice(0, 5),
            lowStock: products
                .filter((p) => (Number(p.inStock) || 0) <= LOW_STOCK)
                .sort((a, b) => a.inStock - b.inStock)
                .slice(0, 6),
        })
    } catch (err) {
        console.error('Seller dashboard error:', err)
        return res.status(500).json({ err: 'Could not load the dashboard.' })
    }
}

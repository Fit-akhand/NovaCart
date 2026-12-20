import connectDB from '../../../../utils/connectDB'
import { PAID_ORDERS, statusFilter } from '../../../../utils/orderFilters'
import Users from '../../../../models/userModel'
import Products from '../../../../models/productModel'
import Orders from '../../../../models/orderModel'
import auth, { isSuperAdmin } from '../../../../middleware/auth'
import { getOrderStatus } from '@/lib/orderStatus'

connectDB()

const DAY = 24 * 60 * 60 * 1000
const round = (n) => Math.round((Number(n) || 0) * 100) / 100

// GET /api/admin/dashboard -> platform numbers, a 14-day sales chart
// and the queues that need the super admin's attention.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSuperAdmin(result)) return res.status(403).json({ err: 'Super admin access required.' })

        const now = Date.now()
        const since30 = new Date(now - 30 * DAY)
        const since14 = new Date(now - 13 * DAY)
        since14.setHours(0, 0, 0, 0)
        const stuckBefore = new Date(now - 3 * DAY)

        const notCancelled = { status: { $ne: 'cancelled' } }

        const [
            revenueAll, revenue30, daily,
            orders, orders30, toShip, stuck, needsReview,
            customers, sellers, pendingSellers, products, outOfStock,
            pendingList, recent,
        ] = await Promise.all([
            Orders.aggregate([{ $match: { ...PAID_ORDERS, ...notCancelled } }, { $group: { _id: null, sum: { $sum: '$total' } } }]),
            Orders.aggregate([{ $match: { ...PAID_ORDERS, ...notCancelled, createdAt: { $gte: since30 } } }, { $group: { _id: null, sum: { $sum: '$total' } } }]),
            Orders.aggregate([
                { $match: { ...PAID_ORDERS, ...notCancelled, createdAt: { $gte: since14 } } },
                { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, sum: { $sum: '$total' }, count: { $sum: 1 } } },
            ]),
            Orders.countDocuments(PAID_ORDERS),
            Orders.countDocuments({ ...PAID_ORDERS, createdAt: { $gte: since30 } }),
            Orders.countDocuments({ ...PAID_ORDERS, ...statusFilter('to-ship') }),
            Orders.countDocuments({ ...PAID_ORDERS, ...statusFilter('to-ship'), createdAt: { $lt: stuckBefore } }),
            Orders.countDocuments({ ...PAID_ORDERS, needsReview: true }),
            Users.countDocuments({ role: 'user' }),
            Users.countDocuments({ role: 'seller', sellerStatus: { $in: ['approved', null] } }),
            Users.countDocuments({ role: 'seller', sellerStatus: 'pending' }),
            Products.countDocuments(),
            Products.countDocuments({ inStock: { $lte: 0 } }),
            Users.find({ role: 'seller', sellerStatus: 'pending' }).select('name email storeName createdAt').sort('createdAt').limit(5).lean(),
            Orders.find(PAID_ORDERS).populate('user', 'name email').sort('-createdAt').limit(6).lean(),
        ])

        // Fill every day of the last 14, including days with no sales.
        const byDay = new Map(daily.map((d) => [d._id, d]))
        const chart = Array.from({ length: 14 }, (_, i) => {
            const date = new Date(since14.getTime() + i * DAY)
            const key = date.toISOString().slice(0, 10)
            return { date: key, revenue: round(byDay.get(key)?.sum), orders: byDay.get(key)?.count || 0 }
        })

        return res.json({
            stats: {
                revenue: round(revenueAll[0]?.sum),
                revenue30: round(revenue30[0]?.sum),
                orders, orders30, toShip, stuck, needsReview,
                customers, sellers, pendingSellers, products, outOfStock,
            },
            chart,
            pendingSellers: pendingList,
            recentOrders: recent.map((o) => ({
                _id: o._id,
                createdAt: o.createdAt,
                total: o.total,
                user: o.user ? { name: o.user.name, email: o.user.email } : null,
                items: (o.cart || []).length,
                status: getOrderStatus(o),
            })),
        })
    } catch (err) {
        console.error('Admin dashboard error:', err)
        return res.status(500).json({ err: 'Could not load the dashboard.' })
    }
}

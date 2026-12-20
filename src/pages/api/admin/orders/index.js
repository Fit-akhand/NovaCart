import connectDB from '../../../../../utils/connectDB'
import { PAID_ORDERS, statusFilter } from '../../../../../utils/orderFilters'
import Orders from '../../../../../models/orderModel'
import Users from '../../../../../models/userModel'
import auth, { isSuperAdmin } from '../../../../../middleware/auth'
import { getOrderStatus } from '@/lib/orderStatus'

connectDB()

const TABS = ['to-ship', 'shipped', 'delivered', 'cancelled']
const PAGE_SIZE = 20
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /api/admin/orders?status=&q=&page= -> paid orders, newest first,
// with a count per tab. `q` matches an order number or a customer's
// name / email. Super admin only.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSuperAdmin(result)) return res.status(403).json({ err: 'Super admin access required.' })

        const status = TABS.includes(req.query.status) ? req.query.status : null
        const page = Math.max(1, parseInt(req.query.page, 10) || 1)
        const q = String(req.query.q || '').trim().replace(/^#/, '').slice(0, 60)

        const search = []
        if (q) {
            if (/^[0-9a-f]{4,24}$/i.test(q)) {
                search.push({ $expr: { $regexMatch: { input: { $toString: '$_id' }, regex: `${escape(q.toLowerCase())}$` } } })
            }
            const rx = new RegExp(escape(q), 'i')
            const users = await Users.find({ $or: [{ name: rx }, { email: rx }] }).select('_id').limit(200).lean()
            if (users.length) search.push({ user: { $in: users.map((u) => u._id) } })
            if (search.length === 0) search.push({ _id: null })
        }

        const base = { ...PAID_ORDERS, ...(search.length ? { $or: search } : {}) }
        const filter = status ? { $and: [base, statusFilter(status)] } : base

        const [orders, total, ...tabCounts] = await Promise.all([
            Orders.find(filter).populate('user', 'name email').sort('-createdAt').skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
            Orders.countDocuments(filter),
            Orders.countDocuments(base),
            ...TABS.map((t) => Orders.countDocuments({ $and: [base, statusFilter(t)] })),
        ])

        return res.json({
            orders: orders.map((o) => ({
                _id: o._id,
                createdAt: o.createdAt,
                total: o.total,
                user: o.user ? { name: o.user.name, email: o.user.email } : null,
                city: o.shippingAddress?.city || '',
                items: (o.cart || []).reduce((n, i) => n + (Number(i.quantity) || 1), 0),
                firstItem: o.cart?.[0]?.title || '',
                needsReview: Boolean(o.needsReview),
                status: getOrderStatus(o),
            })),
            total,
            page,
            pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
            counts: Object.fromEntries([['all', tabCounts[0]], ...TABS.map((t, i) => [t, tabCounts[i + 1]])]),
        })
    } catch (err) {
        console.error('Admin orders error:', err)
        return res.status(500).json({ err: 'Could not load orders.' })
    }
}

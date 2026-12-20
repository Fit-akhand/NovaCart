import connectDB from '../../../../../utils/connectDB'
import Orders from '../../../../../models/orderModel'
import auth, { isSeller } from '../../../../../middleware/auth'
import { CONFIRMED_ORDERS } from '../../../../../utils/orderFilters'
import { sellerProductIds, toSellerOrder } from '../../../../../utils/sellerOrders'

connectDB()

// GET /api/seller/orders -> orders that contain this seller's items,
// each trimmed to the seller's own items.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSeller(result)) return res.status(403).json({ err: 'Approved seller account required.' })

        const ids = await sellerProductIds(result.id)
        if (ids.length === 0) return res.json({ orders: [] })

        const idSet = new Set(ids.map(String))
        const orders = await Orders.find({
            ...CONFIRMED_ORDERS,
            paid: true,
            'cart._id': { $in: ids },
        })
            .populate('user', 'name email')
            .sort('-createdAt')
            .lean()

        return res.json({ orders: orders.map((order) => toSellerOrder(order, idSet)) })
    } catch (err) {
        console.error('Seller orders error:', err)
        return res.status(500).json({ err: 'Could not load orders.' })
    }
}

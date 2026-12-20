import mongoose from 'mongoose'
import connectDB from '../../../../../utils/connectDB'
import Orders from '../../../../../models/orderModel'
import auth, { isSeller } from '../../../../../middleware/auth'
import { sellerProductIds, toSellerOrder } from '../../../../../utils/sellerOrders'

connectDB()

// GET /api/seller/orders/:id -> one order, seller's items only.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSeller(result)) return res.status(403).json({ err: 'Approved seller account required.' })

        const { id } = req.query
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ err: 'Order not found.' })

        const order = await Orders.findOne({ _id: id, paid: true }).populate('user', 'name email').lean()
        const ids = await sellerProductIds(result.id)
        const view = order && toSellerOrder(order, new Set(ids.map(String)))

        if (!view || view.cart.length === 0) return res.status(404).json({ err: 'Order not found.' })
        return res.json({ order: view })
    } catch (err) {
        console.error('Seller order error:', err)
        return res.status(500).json({ err: 'Could not load the order.' })
    }
}

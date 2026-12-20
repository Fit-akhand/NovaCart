import mongoose from 'mongoose'
import connectDB from '../../../../../utils/connectDB'
import Orders from '../../../../../models/orderModel'
import Products from '../../../../../models/productModel'
import auth, { isSuperAdmin } from '../../../../../middleware/auth'
import { getItemStatus, getOrderStatus } from '@/lib/orderStatus'

connectDB()

// GET /api/admin/orders/:id -> the full order, with the seller of
// every item so the admin knows who to contact. Super admin only.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSuperAdmin(result)) return res.status(403).json({ err: 'Super admin access required.' })

        const { id } = req.query
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ err: 'Order not found.' })

        const order = await Orders.findById(id).populate('user', 'name email phone').lean()
        if (!order) return res.status(404).json({ err: 'Order not found.' })

        const ids = (order.cart || []).map((i) => i?._id).filter((v) => mongoose.Types.ObjectId.isValid(v))
        const products = await Products.find({ _id: { $in: ids } })
            .select('seller ownerType')
            .populate('seller', 'name email storeName')
            .lean()
        const sellerOf = new Map(products.map((p) => [String(p._id), p.seller || null]))

        return res.json({
            order: {
                ...order,
                status: getOrderStatus(order),
                cart: (order.cart || []).map((item) => {
                    const seller = sellerOf.get(String(item._id))
                    return {
                        ...item,
                        status: getItemStatus(item, order),
                        seller: seller ? { _id: seller._id, name: seller.storeName || seller.name, email: seller.email } : null,
                    }
                }),
            },
        })
    } catch (err) {
        console.error('Admin order error:', err)
        return res.status(500).json({ err: 'Could not load the order.' })
    }
}

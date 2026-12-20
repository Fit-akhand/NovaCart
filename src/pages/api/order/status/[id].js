import mongoose from 'mongoose'
import connectDB from '../../../../../utils/connectDB'
import Orders from '../../../../../models/orderModel'
import Products from '../../../../../models/productModel'
import auth, { isSeller, isSuperAdmin } from '../../../../../middleware/auth'
import { sellerProductIds, toSellerOrder } from '../../../../../utils/sellerOrders'
import { getItemStatus, nextStatuses, statusOfItems } from '@/lib/orderStatus'

connectDB()

// PATCH /api/order/status/:id  { status, note?, itemIds? }
//
// Sellers move THEIR items forward (placed -> packed -> shipped ->
// delivered). Super admins can move any item and can also cancel
// items that are not delivered yet; cancelled items go back to stock.
export default async function handler(req, res) {
    if (req.method !== 'PATCH') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return

        const admin = isSuperAdmin(result)
        if (!admin && !isSeller(result)) {
            return res.status(403).json({ err: 'You cannot update this order.' })
        }

        const { id } = req.query
        const { status, note = '', itemIds } = req.body || {}
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ err: 'Order not found.' })
        if (typeof note !== 'string' || note.length > 200) {
            return res.status(400).json({ err: 'Notes can be up to 200 characters.' })
        }

        const order = await Orders.findById(id)
        if (!order || !order.paid) return res.status(404).json({ err: 'Order not found.' })

        // Which items may this person touch?
        let allowed
        if (admin) {
            allowed = () => true
        } else {
            const ids = new Set((await sellerProductIds(result.id)).map(String))
            allowed = (item) => ids.has(String(item._id))
        }
        const wanted = Array.isArray(itemIds) && itemIds.length ? new Set(itemIds.map(String)) : null

        const role = admin ? 'admin' : 'seller'
        const now = new Date()
        const restock = []
        let changed = 0

        const cart = (order.cart || []).map((item) => {
            if (!item?._id || !allowed(item) || (wanted && !wanted.has(String(item._id)))) return item
            const current = getItemStatus(item, order)
            if (!nextStatuses(current, role).includes(status)) return item

            changed += 1
            if (status === 'cancelled' && order.stockDeducted) {
                restock.push({ id: item._id, qty: Number(item.quantity) || 1 })
            }
            return {
                ...item,
                status,
                statusHistory: [
                    ...(item.statusHistory || []),
                    { status, at: now, by: result.id, role, note: note.trim() },
                ],
            }
        })

        if (changed === 0) {
            return res.status(400).json({ err: 'Those items cannot be moved to that status.' })
        }

        order.cart = cart
        order.markModified('cart')
        order.status = statusOfItems(cart, order)
        order.delivered = order.status === 'delivered'
        await order.save()

        // Put cancelled units back on the shelf.
        await Promise.all(
            restock.map(({ id: productId, qty }) =>
                Products.updateOne({ _id: productId }, { $inc: { inStock: qty, sold: -qty } })
            )
        )

        const plain = order.toObject()
        let view = plain
        if (!admin) {
            const ids = new Set((await sellerProductIds(result.id)).map(String))
            view = toSellerOrder(plain, ids)
        }

        return res.json({
            msg: `${changed} ${changed === 1 ? 'item' : 'items'} marked ${status}.`,
            order: view,
        })
    } catch (err) {
        console.error('Order status error:', err)
        return res.status(500).json({ err: 'Could not update the order.' })
    }
}

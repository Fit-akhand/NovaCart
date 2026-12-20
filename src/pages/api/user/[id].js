import mongoose from 'mongoose'
import connectDB from '../../../../utils/connectDB'
import Users from '../../../../models/userModel'
import Orders from '../../../../models/orderModel'
import Products from '../../../../models/productModel'
import auth, { isSuperAdmin } from '../../../../middleware/auth'
import { PAID_ORDERS } from '../../../../utils/orderFilters'
import { toSafeUser } from '../../../../utils/safeUser'
import { getOrderStatus } from '@/lib/orderStatus'

connectDB()

// /api/user/:id, super admin only.
//   GET    -> profile, order summary and (for sellers) catalogue size
//   PATCH  { role: 'user' | 'admin' } -> change a customer/admin role
//   DELETE -> remove an account
// Nobody can change or delete themselves or the root admin, and
// sellers are managed through /api/admin/sellers.
export default async function handler(req, res) {
    if (!['GET', 'PATCH', 'DELETE'].includes(req.method)) {
        return res.status(405).json({ err: 'Method not allowed.' })
    }

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSuperAdmin(result)) return res.status(403).json({ err: 'Super admin access required.' })

        const { id } = req.query
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ err: 'User not found.' })

        const user = await Users.findById(id)
        if (!user) return res.status(404).json({ err: 'User not found.' })

        if (req.method === 'GET') {
            const [orders, spent, products] = await Promise.all([
                Orders.find({ user: id, ...PAID_ORDERS }).sort('-createdAt').limit(5).select('createdAt total cart paid delivered status razorpayOrderId').lean(),
                Orders.aggregate([{ $match: { user: user._id, ...PAID_ORDERS, status: { $ne: 'cancelled' } } }, { $group: { _id: null, sum: { $sum: '$total' }, count: { $sum: 1 } } }]),
                user.role === 'seller' ? Products.countDocuments({ seller: id }) : 0,
            ])
            return res.json({
                user: { ...toSafeUser(user), createdAt: user.createdAt },
                summary: { orders: spent[0]?.count || 0, spent: Math.round((spent[0]?.sum || 0) * 100) / 100, products },
                recentOrders: orders.map((o) => ({ _id: o._id, createdAt: o.createdAt, total: o.total, items: (o.cart || []).length, status: getOrderStatus(o) })),
            })
        }

        if (String(user._id) === String(result.id)) {
            return res.status(400).json({ err: 'You cannot change your own account here.' })
        }
        if (user.root) return res.status(400).json({ err: 'The super admin account cannot be changed.' })

        if (req.method === 'PATCH') {
            const { role } = req.body || {}
            if (!['user', 'admin'].includes(role)) return res.status(400).json({ err: 'Invalid role.' })
            if (user.role === 'seller') {
                return res.status(400).json({ err: 'Manage sellers from the Sellers page.' })
            }
            user.role = role
            await user.save()
            return res.json({ msg: role === 'admin' ? 'Made an admin.' : 'Changed to customer.', user: toSafeUser(user) })
        }

        // DELETE
        if (user.role === 'seller' && (await Products.countDocuments({ seller: id })) > 0) {
            return res.status(400).json({ err: 'This seller still has products. Suspend them instead, or remove their products first.' })
        }
        await Users.findByIdAndDelete(id)
        return res.json({ msg: 'Account deleted.' })
    } catch (err) {
        console.error('User admin error:', err)
        return res.status(500).json({ err: 'Something went wrong.' })
    }
}

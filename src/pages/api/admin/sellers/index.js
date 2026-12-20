import connectDB from '../../../../../utils/connectDB'
import Users from '../../../../../models/userModel'
import Products from '../../../../../models/productModel'
import auth, { isSuperAdmin } from '../../../../../middleware/auth'
import { getSellerStatus } from '../../../../../utils/sellerStatus'

connectDB()

// GET /api/admin/sellers -> every seller with their status and a
// summary of their catalogue. Super admin only.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSuperAdmin(result)) return res.status(403).json({ err: 'Super admin access required.' })

        const [sellers, catalog] = await Promise.all([
            Users.find({ role: 'seller' }).select('name email avatar phone role storeName sellerStatus sellerNote createdAt').sort('-createdAt').lean(),
            Products.aggregate([
                { $match: { seller: { $ne: null } } },
                {
                    $group: {
                        _id: '$seller',
                        products: { $sum: 1 },
                        sold: { $sum: { $ifNull: ['$sold', 0] } },
                        sales: { $sum: { $multiply: [{ $ifNull: ['$sold', 0] }, { $ifNull: ['$price', 0] }] } },
                    },
                },
            ]),
        ])

        const stats = new Map(catalog.map((c) => [String(c._id), c]))

        return res.json({
            sellers: sellers.map((s) => {
                const c = stats.get(String(s._id))
                return {
                    ...s,
                    sellerStatus: getSellerStatus(s),
                    products: c?.products || 0,
                    sold: c?.sold || 0,
                    sales: Math.round((c?.sales || 0) * 100) / 100,
                }
            }),
        })
    } catch (err) {
        console.error('Admin sellers error:', err)
        return res.status(500).json({ err: 'Could not load sellers.' })
    }
}

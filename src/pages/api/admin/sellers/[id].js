import mongoose from 'mongoose'
import connectDB from '../../../../../utils/connectDB'
import Users from '../../../../../models/userModel'
import auth, { isSuperAdmin } from '../../../../../middleware/auth'
import { toSafeUser } from '../../../../../utils/safeUser'

connectDB()

const STATUSES = ['approved', 'rejected', 'suspended', 'pending']

// PATCH /api/admin/sellers/:id { status, note? } -> approve, reject,
// suspend or reopen a seller account. Super admin only.
export default async function handler(req, res) {
    if (req.method !== 'PATCH') return res.status(405).json({ err: 'Method not allowed.' })

    try {
        const result = await auth(req, res)
        if (!result) return
        if (!isSuperAdmin(result)) return res.status(403).json({ err: 'Super admin access required.' })

        const { id } = req.query
        const { status, note = '' } = req.body || {}
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ err: 'Seller not found.' })
        if (!STATUSES.includes(status)) return res.status(400).json({ err: 'Unknown seller status.' })
        if (typeof note !== 'string' || note.length > 300) return res.status(400).json({ err: 'Note is too long.' })
        if (['rejected', 'suspended'].includes(status) && !note.trim()) {
            return res.status(400).json({ err: 'Please give the seller a reason.' })
        }

        const seller = await Users.findOneAndUpdate(
            { _id: id, role: 'seller' },
            { sellerStatus: status, sellerNote: status === 'approved' ? '' : note.trim() },
            { new: true }
        )
        if (!seller) return res.status(404).json({ err: 'Seller not found.' })

        return res.json({ msg: `Seller ${status}.`, user: toSafeUser(seller) })
    } catch (err) {
        console.error('Seller status error:', err)
        return res.status(500).json({ err: 'Could not update the seller.' })
    }
}

import connectDB from '../../../../utils/connectDB'
import Users from '../../../../models/userModel'
import auth from '../../../../middleware/auth'
import bcrypt from 'bcryptjs'

connectDB()

export default async (req, res) => {
    switch(req.method){
        case "PATCH":
            await resetPassword(req, res)
            break;
        default:
            return res.status(405).json({ err: 'Method not allowed.' })
    }
}


const resetPassword = async (req, res) => {
    try {
        const result = await auth(req, res)
        if (!result) return

        const { currentPassword, password } = req.body

        if (typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({ err: 'Password must be at least 6 characters.' })
        }

        // Changing a password requires the current one.
        const user = await Users.findById(result.id).select('+password')
        if (!user) {
            return res.status(404).json({ err: 'Account not found.' })
        }

        const matches =
            typeof currentPassword === 'string' &&
            (await bcrypt.compare(currentPassword, user.password))

        if (!matches) {
            return res.status(400).json({ err: 'Your current password is incorrect.' })
        }

        const passwordHash = await bcrypt.hash(password, 12)
        await Users.updateOne({ _id: result.id }, { password: passwordHash })

        res.json({ msg: 'Password updated.' })
        
    } catch (err) {
        return res.status(500).json({err: 'Something went wrong.'})
    }   
}

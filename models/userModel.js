import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['user', 'seller', 'admin'],
        default: 'user'
    },

    root: {
        type: Boolean,
        default: false
    },

    avatar: {
        type: String,
        default:
            'https://res.cloudinary.com/devatchannel/image/upload/v1602752402/avatar/avatar_cugq40.png'
    },

    address: {
        type: String,
        default: ''
    },

    city: {
        type: String,
        default: ''
    },

    state: {
        type: String,
        default: ''
    },

    pincode: {
        type: String,
        default: ''
    },

    phone: {
        type: String,
        default: ''
    },

    // ---- Seller account (role: 'seller' only) ----
    // New sellers start 'pending' until a super admin approves them.
    // Sellers created before approval existed have no value and are
    // treated as approved (see utils/sellerStatus.js).
    sellerStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'suspended']
    },

    storeName: {
        type: String,
        trim: true,
        maxlength: 60,
        default: ''
    },

    // Reason shown to the seller when rejected or suspended.
    sellerNote: {
        type: String,
        trim: true,
        maxlength: 300,
        default: ''
    }
}, {
    timestamps: true
})

let Dataset =
    mongoose.models.user ||
    mongoose.model('user', userSchema)

export default Dataset
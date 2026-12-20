import Products from '../models/productModel'
import { getItemStatus, statusOfItems } from '@/lib/orderStatus'

// IDs (as strings) of every product this seller owns.
export const sellerProductIds = async (sellerId) => {
    const products = await Products.find({ seller: sellerId }).select('_id').lean()
    return products.map((p) => p._id)
}

// A seller only ever sees their own items in an order, plus the
// customer details they need to ship it. Other sellers' items,
// prices and the full order total stay hidden.
export const toSellerOrder = (order, idSet) => {
    const items = (order.cart || [])
        .filter((item) => item?._id && idSet.has(String(item._id)))
        .map((item) => ({ ...item, status: getItemStatus(item, order) }))

    const sellerTotal = items
        .filter((item) => item.status !== 'cancelled')
        .reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0)

    return {
        _id: order._id,
        createdAt: order.createdAt,
        dateOfPayment: order.dateOfPayment || null,
        paid: order.paid,
        delivered: order.delivered,
        user: order.user ? { name: order.user.name, email: order.user.email } : null,
        shippingAddress: order.shippingAddress || null,
        cart: items,
        sellerTotal: Math.round(sellerTotal * 100) / 100,
        status: statusOfItems(items, order),
    }
}

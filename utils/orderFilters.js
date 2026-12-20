// Checkout creates a pending order before the customer pays.
// Until payment is confirmed it is just a placeholder, so it must
// never show up in order lists, counts or dashboards.
export const CONFIRMED_ORDERS = {
    $nor: [
        { paid: false, razorpayOrderId: { $type: 'string' } }
    ]
}

// Paid orders only (confirmed and actually paid).
export const PAID_ORDERS = { paid: true }

// Mongo filter for an order status. Orders saved before per-item
// tracking have no `status`, only the old `delivered` flag.
export const statusFilter = (status) => {
    const legacy = { status: { $exists: false } }
    if (status === 'delivered') return { $or: [{ status: 'delivered' }, { ...legacy, delivered: true }] }
    if (status === 'placed') return { $or: [{ status: 'placed' }, { ...legacy, delivered: { $ne: true } }] }
    if (status === 'to-ship') {
        return { $or: [{ status: { $in: ['placed', 'packed'] } }, { ...legacy, delivered: { $ne: true } }] }
    }
    return { status }
}

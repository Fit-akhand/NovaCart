// Order / item lifecycle shared by customer, seller and admin views
// and by the order APIs. Each cart item carries its own `status` and
// `statusHistory` because one order can hold items from several
// sellers, and each seller ships their own items.
export const ORDER_STEPS = ['placed', 'packed', 'shipped', 'delivered']

export const STATUS_META = {
  pending: { label: 'Awaiting payment', variant: 'warning' },
  placed: { label: 'Placed', variant: 'blue' },
  packed: { label: 'Packed', variant: 'blue' },
  shipped: { label: 'Shipped', variant: 'blue' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  // Seller account states
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  suspended: { label: 'Suspended', variant: 'danger' },
  in_review: { label: 'Pending approval', variant: 'warning' },
}

// Status of one cart item. Items from before per-item tracking fall
// back to the order's old delivered flag.
export const getItemStatus = (item, order) =>
  item?.status || (order?.delivered ? 'delivered' : 'placed')

// Overall order status = the least-progressed item that is not
// cancelled. All items cancelled = cancelled.
export const statusOfItems = (items = [], order) => {
  const statuses = items.map((item) => getItemStatus(item, order))
  const active = statuses.filter((s) => s !== 'cancelled')
  if (statuses.length && active.length === 0) return 'cancelled'
  if (active.length === 0) return 'placed'
  return active.reduce((min, s) =>
    ORDER_STEPS.indexOf(s) < ORDER_STEPS.indexOf(min) ? s : min
  )
}

export const getOrderStatus = (order) => {
  if (!order) return 'pending'
  if (!order.paid && order.razorpayOrderId) return 'pending'
  const items = Array.isArray(order.cart) ? order.cart : []
  if (items.length === 0) return order.delivered ? 'delivered' : 'placed'
  return statusOfItems(items, order)
}

// Which statuses a role may move an item to from `current`.
// Sellers only move forward; admins may also cancel anything
// that is not delivered yet.
export const nextStatuses = (current, role) => {
  if (current === 'delivered' || current === 'cancelled') return []
  const forward = ORDER_STEPS.slice(ORDER_STEPS.indexOf(current) + 1)
  return role === 'admin' ? [...forward, 'cancelled'] : forward
}

// Earliest time each step was reached, from the items' history.
export const stepDates = (items = [], order) => {
  const dates = { placed: order?.dateOfPayment || order?.createdAt }
  items.forEach((item) =>
    (item.statusHistory || []).forEach(({ status, at }) => {
      if (!dates[status] || new Date(at) < new Date(dates[status])) dates[status] = at
    })
  )
  if (!dates.delivered && order?.delivered) dates.delivered = order.updatedAt
  return dates
}

export const orderNumber = (order) => `#${String(order?._id || '').slice(-8).toUpperCase()}`

export const formatDate = (value, withTime = false) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
      })
    : ''

// Orders the signed-in person placed themselves. Sellers and admins
// also receive orders they sell/oversee in state.orders.
export const ownOrders = (orders = [], user) =>
  (Array.isArray(orders) ? orders : []).filter(
    (order) => String(order?.user?._id || order?.user) === String(user?._id || user?.id)
  )

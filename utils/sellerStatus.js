// Effective seller status. Sellers created before the approval flow
// have no sellerStatus and keep working as approved.
export const getSellerStatus = (user) =>
    user?.role === 'seller' ? user.sellerStatus || 'approved' : null

export const isApprovedSellerUser = (user) =>
    getSellerStatus(user) === 'approved'

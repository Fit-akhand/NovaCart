// Category/subcategory discounts applied to a product for display.
// Checkout re-prices on the server (api/create-order).

export const getEffectiveDiscount = (category, subcategory) => {
    // Subcategory discount overrides parent category discount
    if (
        subcategory &&
        subcategory.discountActive === true
    ) {
        return Number(subcategory.discountPercent) || 0
    }

    // Otherwise inherit parent category discount
    if (
        category &&
        category.discountActive === true
    ) {
        return Number(category.discountPercent) || 0
    }

    return 0
}

const calculateDiscountedPrice = (price, discountPercent) => {
    const originalPrice = Number(price) || 0
    const discount = Number(discountPercent) || 0

    return Math.round(
        originalPrice * (1 - discount / 100) * 100
    ) / 100
}

export const formatProduct = (product) => {
    const productObject =
        typeof product.toObject === 'function'
            ? product.toObject()
            : product

    const category = productObject.category
    const subcategory = productObject.subcategory

    const discountPercent = getEffectiveDiscount(
        category,
        subcategory
    )

    const originalPrice =
        Number(productObject.price) || 0

    const discountedPrice =
        calculateDiscountedPrice(
            originalPrice,
            discountPercent
        )

    return {
        ...productObject,

        originalPrice,

        discountPercent,

        discountedPrice
    }
}

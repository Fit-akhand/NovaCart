import connectDB from '../../../../utils/connectDB'
import Products from '../../../../models/productModel'
import auth, { isSeller } from '../../../../middleware/auth'

connectDB()

export default async function handler(req, res) {
    try {
        const result = await auth(req, res)

        if (!result) return

        // ==========================================
        // SUPER ADMIN
        // ==========================================

        if (
            result.role === 'admin' &&
            result.root === true
        ) {
            // GET: every product on the platform, newest first, with
            // the seller who owns it (null = NovaCart's own).
            if (req.method === 'GET') {
                const products = await Products.find()
                    .populate('category', 'name discount')
                    .populate('subcategory', 'name discount')
                    .populate('seller', 'name storeName email')
                    .sort('-createdAt')
                    .lean()
                return res.status(200).json({ result: products.length, products })
            }

            // PATCH { id, stock }: set stock on NovaCart's own products.
            // Sellers manage their own stock.
            if (req.method === 'PATCH') {
                const { id } = req.body || {}
                const stock = Number(req.body?.stock)
                if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
                    return res.status(400).json({ err: 'Stock must be a whole number from 0 to 100000.' })
                }
                const product = await Products.findOneAndUpdate(
                    { _id: id, ownerType: 'admin' },
                    { inStock: stock },
                    { new: true }
                )
                if (!product) {
                    return res.status(404).json({ err: 'Only NovaCart products can be restocked here.' })
                }
                return res.json({ msg: 'Stock updated.', product })
            }

            // DELETE ?id=: remove any listing (e.g. one that breaks
            // the marketplace rules).
            if (req.method === 'DELETE') {
                const product = await Products.findByIdAndDelete(req.query.id)
                if (!product) return res.status(404).json({ err: 'Product not found.' })
                return res.json({ msg: 'Product removed.' })
            }

            return res.status(405).json({ err: 'Method not allowed.' })
        }

        // ==========================================
        // SELLER
        // ==========================================

        if (isSeller(result)) {
            // ------------------------------------------
            // GET SELLER PRODUCTS
            // ------------------------------------------

            if (req.method === 'GET') {
                const products =
                    await Products.find({
                        seller: result.id,
                        ownerType: 'seller'
                    })
                        .populate('category')
                        .populate('subcategory')
                        .sort('-createdAt')


                return res.status(200).json({
                    status: 'success',
                    result: products.length,
                    products
                })
            }

            // ------------------------------------------
            // UPDATE SELLER PRODUCT STOCK
            // ------------------------------------------

            // Set an exact stock level: { id, stock }
            if (req.method === 'PATCH' && req.body?.stock !== undefined) {
                const stock = Number(req.body.stock)
                if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
                    return res.status(400).json({ err: 'Stock must be a whole number from 0 to 100000.' })
                }
                const product = await Products.findOneAndUpdate(
                    { _id: req.body.id, seller: result.id, ownerType: 'seller' },
                    { inStock: stock },
                    { new: true }
                )
                if (!product) {
                    return res.status(404).json({ err: 'Product not found or you do not own this product.' })
                }
                return res.json({ msg: 'Stock updated.', product })
            }

            if (req.method === 'PATCH') {
                const { id, change } = req.body

                if (!id) {
                    return res.status(400).json({
                        err: 'Product ID is required.'
                    })
                }

                const stockChange = Number(change)

                if (
                    !Number.isInteger(stockChange) ||
                    ![-1, 1].includes(stockChange)
                ) {
                    return res.status(400).json({
                        err: 'Stock change must be either +1 or -1.'
                    })
                }

                // IMPORTANT:
                // Seller can only change stock
                // of their own products.
                const product =
                    await Products.findOne({
                        _id: id,
                        seller: result.id,
                        ownerType: 'seller'
                    })

                if (!product) {
                    return res.status(404).json({
                        err:
                            'Product not found or you do not own this product.'
                    })
                }

                const currentStock =
                    Number(product.inStock) || 0

                const newStock =
                    currentStock + stockChange

                if (newStock < 0) {
                    return res.status(400).json({
                        err:
                            'Stock cannot be less than 0.'
                    })
                }

                product.inStock = newStock

                await product.save()

                return res.status(200).json({
                    status: 'success',
                    msg:
                        stockChange === 1
                            ? 'Stock increased successfully.'
                            : 'Stock decreased successfully.',
                    product
                })
            }

            // ------------------------------------------
            // DELETE SELLER PRODUCT
            // ------------------------------------------

            if (req.method === 'DELETE') {
                const { id } = req.query

                if (!id) {
                    return res.status(400).json({
                        err: 'Product ID is required.'
                    })
                }

                const product =
                    await Products.findOne({
                        _id: id,
                        seller: result.id,
                        ownerType: 'seller'
                    })

                if (!product) {
                    return res.status(404).json({
                        err:
                            'Product not found or you do not own this product.'
                    })
                }

                await Products.findByIdAndDelete(id)

                return res.status(200).json({
                    msg:
                        'Product deleted successfully.'
                })
            }

            return res.status(405).json({
                err: 'Method not allowed.'
            })
        }

        // ==========================================
        // NOT ALLOWED
        // ==========================================

        return res.status(403).json({
            err:
                'Seller or Super Admin access required.'
        })

    } catch (err) {
        console.error(
            'Products API error:',
            err
        )

        return res.status(500).json({
            err:
                err.message ||
                'Something went wrong.'
        })
    }
}
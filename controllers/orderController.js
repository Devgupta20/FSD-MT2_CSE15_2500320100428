const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const {
    ensureValidObjectId,
    parsePositiveQuantity,
    requireNonEmptyString,
    assertProductAvailable
} = require("../utils/validation");

const ALLOWED_STATUS_UPDATES = ["Shipped", "Delivered"];

/**
 * Normalizes order items from req.body (products/items) or falls back
 * to the user's cart items when no explicit products array is supplied.
 */
async function resolveOrderItems(userName, body) {
    const rawItems = body.products !== undefined ? body.products : body.items;

    if (rawItems !== undefined) {
        if (!Array.isArray(rawItems) || rawItems.length === 0) {
            throw new AppError(400, "products must be a non-empty array");
        }

        const aggregated = new Map();
        for (const item of rawItems) {
            if (!item || typeof item !== "object") {
                throw new AppError(400, "Invalid product entry");
            }
            ensureValidObjectId(item.productId, "product ID");
            const qty = parsePositiveQuantity(item.quantity);
            const key = String(item.productId);
            aggregated.set(key, (aggregated.get(key) || 0) + qty);
        }

        return {
            items: Array.from(aggregated.entries()).map(([productId, quantity]) => ({
                productId,
                quantity
            })),
            fromCart: false
        };
    }

    const cartItems = await Cart.find({ userName });
    if (cartItems.length === 0) {
        throw new AppError(400, "Cart is empty and no products were provided");
    }

    return {
        items: cartItems.map((item) => ({
            productId: String(item.productId),
            quantity: item.quantity
        })),
        fromCart: true
    };
}

/**
 * Restores product stock if an order placement fails partway through.
 */
async function rollbackStock(decrementedItems) {
    for (const item of decrementedItems) {
        await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity }
        });
    }
}

// POST /api/orders - Place a new order
async function placeOrder(req, res, next) {
    const decremented = [];
    try {
        const body = req.body || {};
        const trimmedUser = requireNonEmptyString(body.userName, "userName");
        const { items, fromCart } = await resolveOrderItems(trimmedUser, body);

        const productDocs = await Product.find({
            _id: { $in: items.map((item) => item.productId) }
        });
        const productMap = new Map(productDocs.map((doc) => [String(doc._id), doc]));

        const orderProducts = [];
        let totalAmount = 0;

        for (const item of items) {
            const product = productMap.get(item.productId);
            assertProductAvailable(product, item.quantity);

            orderProducts.push({
                productId: product._id,
                productName: product.productName,
                price: product.price,
                quantity: item.quantity
            });
            totalAmount += product.price * item.quantity;
        }

        for (const item of items) {
            const updatedProduct = await Product.findOneAndUpdate(
                { _id: item.productId, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { returnDocument: "after" }
            );
            if (!updatedProduct) {
                throw new AppError(400, "Insufficient product stock during order placement");
            }
            decremented.push(item);
        }

        const order = await Order.create({
            userName: trimmedUser,
            products: orderProducts,
            totalAmount,
            orderStatus: "Placed"
        });

        if (fromCart) {
            await Cart.deleteMany({ userName: trimmedUser });
        }

        res.status(201).json(order);
    } catch (err) {
        if (decremented.length > 0) {
            await rollbackStock(decremented).catch(() => {});
        }
        next(err);
    }
}

// GET /api/orders - Retrieve all orders
async function getAllOrders(req, res, next) {
    try {
        const orders = await Order.find().sort({ orderDate: -1 });
        res.status(200).json(orders);
    } catch (err) {
        next(err);
    }
}

// GET /api/orders/:id - Retrieve order by ID
async function getOrderById(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "order ID");
        const order = await Order.findById(req.params.id);
        if (!order) {
            throw new AppError(404, "Order not found");
        }
        res.status(200).json(order);
    } catch (err) {
        next(err);
    }
}

// PUT /api/orders/:id/status - Update order status
async function updateOrderStatus(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "order ID");
        const body = req.body || {};
        const nextStatus = body.orderStatus !== undefined ? body.orderStatus : body.status;

        if (!ALLOWED_STATUS_UPDATES.includes(nextStatus)) {
            throw new AppError(400, "orderStatus can only be updated to Shipped or Delivered");
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus: nextStatus },
            { returnDocument: "after", runValidators: true }
        );
        if (!order) {
            throw new AppError(404, "Order not found");
        }
        res.status(200).json(order);
    } catch (err) {
        next(err);
    }
}

module.exports = {
    placeOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus
};

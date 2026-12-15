const express = require("express");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { ensureValidObjectId, parsePositiveQuantity } = require("../utils/validation");

const router = express.Router();
const ALLOWED_STATUS_UPDATES = ["Shipped", "Delivered"];

/**
 * Normalizes requested order items either from req.body (products/items)
 * or from the user's shopping cart when no products array is passed.
 */
async function resolveOrderItems(userName, body, res) {
    const rawItems = body.products !== undefined ? body.products : body.items;

    if (rawItems !== undefined) {
        if (!Array.isArray(rawItems) || rawItems.length === 0) {
            res.status(400).json({ message: "products must be a non-empty array" });
            return null;
        }

        const aggregated = new Map();
        for (const item of rawItems) {
            if (!item || !ensureValidObjectId(item.productId, res, "product ID")) {
                if (!item) res.status(400).json({ message: "Invalid product entry" });
                return null;
            }
            const qty = parsePositiveQuantity(item.quantity, res);
            if (qty === null) return null;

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
        res.status(400).json({ message: "Cart is empty and no products were provided" });
        return null;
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
 * Restores stock for any products already decremented if a later step fails.
 */
async function rollbackStock(decrementedItems) {
    for (const item of decrementedItems) {
        await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity }
        });
    }
}

// POST /api/orders - Place a new order
router.post("/", async (req, res) => {
    const trimmedUser = typeof req.body.userName === "string" ? req.body.userName.trim() : "";
    if (!trimmedUser) {
        return res.status(400).json({ message: "userName is required" });
    }

    const decremented = [];
    try {
        const resolved = await resolveOrderItems(trimmedUser, req.body, res);
        if (!resolved) return;

        const { items, fromCart } = resolved;
        const productDocs = await Product.find({
            _id: { $in: items.map((item) => item.productId) }
        });
        const productMap = new Map(productDocs.map((doc) => [String(doc._id), doc]));

        const orderProducts = [];
        let totalAmount = 0;

        for (const item of items) {
            const product = productMap.get(item.productId);
            if (!product) {
                return res.status(404).json({ message: `Product not found: ${item.productId}` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.productName}. Available: ${product.stock}`
                });
            }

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
                await rollbackStock(decremented);
                return res.status(400).json({
                    message: "Insufficient product stock during order placement"
                });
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
        res.status(400).json({ message: err.message });
    }
});

// GET /api/orders - Retrieve all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find().sort({ orderDate: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/orders/:id - Retrieve order by ID
router.get("/:id", async (req, res) => {
    if (!ensureValidObjectId(req.params.id, res, "order ID")) return;

    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/orders/:id/status - Update order status
router.put("/:id/status", async (req, res) => {
    if (!ensureValidObjectId(req.params.id, res, "order ID")) return;

    const nextStatus = req.body.orderStatus !== undefined ? req.body.orderStatus : req.body.status;
    if (!ALLOWED_STATUS_UPDATES.includes(nextStatus)) {
        return res.status(400).json({
            message: "orderStatus can only be updated to Shipped or Delivered"
        });
    }

    try {
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus: nextStatus },
            { returnDocument: "after", runValidators: true }
        );
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        res.json(order);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;

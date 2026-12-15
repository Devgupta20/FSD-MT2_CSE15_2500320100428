const express = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { ensureValidObjectId } = require("../utils/validation");

const router = express.Router();

/**
 * Parses and validates that quantity is an integer strictly greater than zero.
 */
function parsePositiveQuantity(rawQuantity, res) {
    if (rawQuantity === undefined || rawQuantity === null || rawQuantity === "") {
        res.status(400).json({ message: "quantity is required" });
        return null;
    }
    const qty = Number(rawQuantity);
    if (!Number.isInteger(qty) || qty <= 0) {
        res.status(400).json({ message: "Quantity must be an integer greater than zero" });
        return null;
    }
    return qty;
}

/**
 * Verifies the product exists and has enough stock for the requested quantity.
 */
async function checkProductAvailability(productId, requestedQuantity, res) {
    const product = await Product.findById(productId);
    if (!product) {
        res.status(404).json({ message: "Product not found" });
        return null;
    }
    if (product.stock <= 0) {
        res.status(400).json({ message: "Product is out of stock" });
        return null;
    }
    if (requestedQuantity > product.stock) {
        res.status(400).json({
            message: `Insufficient stock. Only ${product.stock} unit(s) available`
        });
        return null;
    }
    return product;
}

// POST /api/cart - Add a product to cart
router.post("/", async (req, res) => {
    const { userName, productId, quantity } = req.body;

    const trimmedUser = typeof userName === "string" ? userName.trim() : "";
    if (!trimmedUser) {
        return res.status(400).json({ message: "userName is required" });
    }
    if (!ensureValidObjectId(productId, res, "product ID")) return;

    const qty = parsePositiveQuantity(quantity, res);
    if (qty === null) return;

    try {
        const existingItem = await Cart.findOne({ userName: trimmedUser, productId });
        const totalQuantity = existingItem ? existingItem.quantity + qty : qty;

        const product = await checkProductAvailability(productId, totalQuantity, res);
        if (!product) return;

        if (existingItem) {
            existingItem.quantity = totalQuantity;
            const updatedItem = await existingItem.save();
            return res.status(200).json(updatedItem);
        }

        const cartItem = await Cart.create({
            userName: trimmedUser,
            productId,
            quantity: qty
        });
        res.status(201).json(cartItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/cart/:userName - Retrieve cart items of a user
router.get("/:userName", async (req, res) => {
    const trimmedUser = req.params.userName.trim();
    if (!trimmedUser) {
        return res.status(400).json({ message: "userName is required" });
    }

    try {
        const cartItems = await Cart.find({ userName: trimmedUser }).populate("productId");
        res.json(cartItems);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/cart/:id - Update product quantity
router.put("/:id", async (req, res) => {
    if (!ensureValidObjectId(req.params.id, res, "cart item ID")) return;

    const qty = parsePositiveQuantity(req.body.quantity, res);
    if (qty === null) return;

    try {
        const cartItem = await Cart.findById(req.params.id);
        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        const product = await checkProductAvailability(cartItem.productId, qty, res);
        if (!product) return;

        cartItem.quantity = qty;
        const updatedItem = await cartItem.save();
        res.json(updatedItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/cart/:id - Remove an item from cart
router.delete("/:id", async (req, res) => {
    if (!ensureValidObjectId(req.params.id, res, "cart item ID")) return;

    try {
        const deletedItem = await Cart.findByIdAndDelete(req.params.id);
        if (!deletedItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }
        res.json({ message: "Item removed from cart", cartItem: deletedItem });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const {
    ensureValidObjectId,
    parsePositiveQuantity,
    requireNonEmptyString,
    assertProductAvailable
} = require("../utils/validation");

// POST /api/cart - Add a product to cart
async function addToCart(req, res, next) {
    try {
        const body = req.body || {};
        const trimmedUser = requireNonEmptyString(body.userName, "userName");
        ensureValidObjectId(body.productId, "product ID");
        const qty = parsePositiveQuantity(body.quantity);

        const existingItem = await Cart.findOne({
            userName: trimmedUser,
            productId: body.productId
        });
        const totalQuantity = existingItem ? existingItem.quantity + qty : qty;

        const product = await Product.findById(body.productId);
        assertProductAvailable(product, totalQuantity);

        if (existingItem) {
            existingItem.quantity = totalQuantity;
            const updatedItem = await existingItem.save();
            return res.status(200).json(updatedItem);
        }

        const cartItem = await Cart.create({
            userName: trimmedUser,
            productId: body.productId,
            quantity: qty
        });
        res.status(201).json(cartItem);
    } catch (err) {
        next(err);
    }
}

// GET /api/cart/:userName - Retrieve cart items of a user
async function getCartByUser(req, res, next) {
    try {
        const trimmedUser = requireNonEmptyString(req.params.userName, "userName");
        const cartItems = await Cart.find({ userName: trimmedUser }).populate("productId");
        res.status(200).json(cartItems);
    } catch (err) {
        next(err);
    }
}

// PUT /api/cart/:id - Update product quantity
async function updateCartItemQuantity(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "cart item ID");
        const qty = parsePositiveQuantity((req.body || {}).quantity);

        const cartItem = await Cart.findById(req.params.id);
        if (!cartItem) {
            throw new AppError(404, "Cart item not found");
        }

        const product = await Product.findById(cartItem.productId);
        assertProductAvailable(product, qty);

        cartItem.quantity = qty;
        const updatedItem = await cartItem.save();
        res.status(200).json(updatedItem);
    } catch (err) {
        next(err);
    }
}

// DELETE /api/cart/:id - Remove an item from cart
async function removeCartItem(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "cart item ID");
        const deletedItem = await Cart.findByIdAndDelete(req.params.id);
        if (!deletedItem) {
            throw new AppError(404, "Cart item not found");
        }
        res.status(200).json({ message: "Item removed from cart", cartItem: deletedItem });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    addToCart,
    getCartByUser,
    updateCartItemQuantity,
    removeCartItem
};

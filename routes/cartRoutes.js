const express = require("express");
const {
    addToCart,
    getCartByUser,
    updateCartItemQuantity,
    removeCartItem
} = require("../controllers/cartController");

const router = express.Router();

router.post("/", addToCart);
router.get("/:userName", getCartByUser);
router.put("/:id", updateCartItemQuantity);
router.delete("/:id", removeCartItem);

module.exports = router;

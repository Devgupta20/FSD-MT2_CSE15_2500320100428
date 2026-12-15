const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

/**
 * Ensures the route :id param is a valid MongoDB ObjectId before querying.
 */
function ensureValidId(id, res) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({ message: "Invalid product ID" });
        return false;
    }
    return true;
}

// POST /api/products - Add a new product
router.post("/", async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/products - Retrieve all products
router.get("/", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/products/:id - Retrieve product by ID
router.get("/:id", async (req, res) => {
    if (!ensureValidId(req.params.id, res)) return;

    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/products/:id - Update product by ID
router.put("/:id", async (req, res) => {
    if (!ensureValidId(req.params.id, res)) return;

    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: "after", runValidators: true }
        );
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json(product);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/products/:id - Delete product by ID
router.delete("/:id", async (req, res) => {
    if (!ensureValidId(req.params.id, res)) return;

    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json({ message: "Product deleted", product });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

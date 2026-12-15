const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const { ensureValidObjectId } = require("../utils/validation");

const UPDATABLE_FIELDS = ["productName", "category", "price", "stock", "description"];

// POST /api/products - Add a new product
async function createProduct(req, res, next) {
    try {
        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
            throw new AppError(400, "Product payload is required");
        }
        const product = await Product.create(body);
        res.status(201).json(product);
    } catch (err) {
        next(err);
    }
}

// GET /api/products - Retrieve all products
async function getAllProducts(req, res, next) {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (err) {
        next(err);
    }
}

// GET /api/products/:id - Retrieve product by ID
async function getProductById(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "product ID");
        const product = await Product.findById(req.params.id);
        if (!product) {
            throw new AppError(404, "Product not found");
        }
        res.status(200).json(product);
    } catch (err) {
        next(err);
    }
}

// PUT /api/products/:id - Update product by ID
async function updateProduct(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "product ID");
        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new AppError(400, "Update payload is required");
        }

        const updates = {};
        for (const field of UPDATABLE_FIELDS) {
            if (body[field] !== undefined) {
                updates[field] = body[field];
            }
        }
        if (Object.keys(updates).length === 0) {
            throw new AppError(400, "At least one valid product field is required for update");
        }

        const product = await Product.findByIdAndUpdate(req.params.id, updates, {
            returnDocument: "after",
            runValidators: true
        });
        if (!product) {
            throw new AppError(404, "Product not found");
        }
        res.status(200).json(product);
    } catch (err) {
        next(err);
    }
}

// DELETE /api/products/:id - Delete product by ID
async function deleteProduct(req, res, next) {
    try {
        ensureValidObjectId(req.params.id, "product ID");
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            throw new AppError(404, "Product not found");
        }
        res.status(200).json({ message: "Product deleted", product });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
};

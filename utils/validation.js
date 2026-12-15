const mongoose = require("mongoose");
const AppError = require("./AppError");

/**
 * Throws a 400 AppError if the provided ID is not a valid MongoDB ObjectId.
 */
function ensureValidObjectId(id, label = "ID") {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, `Invalid ${label}`);
    }
}

/**
 * Parses and validates that quantity is an integer strictly greater than zero.
 */
function parsePositiveQuantity(rawQuantity) {
    if (rawQuantity === undefined || rawQuantity === null || rawQuantity === "") {
        throw new AppError(400, "quantity is required");
    }
    const qty = Number(rawQuantity);
    if (!Number.isInteger(qty) || qty <= 0) {
        throw new AppError(400, "Quantity must be an integer greater than zero");
    }
    return qty;
}

/**
 * Validates and trims a required string field.
 */
function requireNonEmptyString(value, fieldName) {
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (!trimmed) {
        throw new AppError(400, `${fieldName} is required`);
    }
    return trimmed;
}

/**
 * Ensures a product exists and has sufficient stock for the requested quantity.
 */
function assertProductAvailable(product, requestedQuantity) {
    if (!product) {
        throw new AppError(404, "Product not found");
    }
    if (product.stock <= 0) {
        throw new AppError(400, `${product.productName} is out of stock`);
    }
    if (requestedQuantity > product.stock) {
        throw new AppError(
            400,
            `Insufficient stock for ${product.productName}. Available: ${product.stock}`
        );
    }
}

module.exports = {
    ensureValidObjectId,
    parsePositiveQuantity,
    requireNonEmptyString,
    assertProductAvailable
};

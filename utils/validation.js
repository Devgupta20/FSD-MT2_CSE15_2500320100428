const mongoose = require("mongoose");

/**
 * Validates that a route/body ID is a valid MongoDB ObjectId.
 * Sends a 400 response and returns false if invalid.
 */
function ensureValidObjectId(id, res, label = "ID") {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({ message: `Invalid ${label}` });
        return false;
    }
    return true;
}

/**
 * Parses and validates that quantity is an integer strictly greater than zero.
 * Sends a 400 response and returns null if invalid.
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

module.exports = { ensureValidObjectId, parsePositiveQuantity };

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

module.exports = { ensureValidObjectId };

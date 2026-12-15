/**
 * Fallback middleware for unmatched API routes (404).
 */
function notFoundHandler(req, res) {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
}

/**
 * Centralized Express error-handling middleware mapping operational,
 * JSON syntax, and Mongoose errors to consistent HTTP status codes.
 */
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // Malformed JSON request body from express.json()
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ message: "Invalid JSON payload" });
    }

    // Mongoose schema validation error
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ message: messages.join("; ") });
    }

    // Mongoose cast error (e.g. invalid ObjectId or non-numeric field)
    if (err.name === "CastError") {
        return res.status(400).json({
            message: `Invalid value for ${err.path}`
        });
    }

    if (err.isOperational && err.statusCode) {
        return res.status(err.statusCode).json({ message: err.message });
    }

    console.error("Unhandled server error:", err);
    return res.status(500).json({ message: "Internal server error" });
}

module.exports = { notFoundHandler, errorHandler };

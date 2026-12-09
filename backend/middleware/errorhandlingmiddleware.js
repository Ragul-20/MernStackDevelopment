const multer = require("multer");

/**
 * Centralized Express error handling middleware.
 */
const errormiddleware = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof multer.MulterError) {
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "File size exceeds the 5MB limit"
                : err.message;
        return res.status(400).json({
            success: false,
            message
        });
    }

    if (err.name === "ValidationError") {
        const message = Object.values(err.errors)
            .map((e) => e.message)
            .join(", ");
        return res.status(400).json({
            success: false,
            message: message || "Validation failed"
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid resource identifier"
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Email already exists"
        });
    }

    if (err.message === "Not allowed by CORS") {
        return res.status(403).json({
            success: false,
            message: "Origin not allowed by CORS"
        });
    }

    const statusCode = err.statusCode || 500;
    const message =
        statusCode >= 500 && process.env.NODE_ENV === "production"
            ? "Internal server error"
            : err.message || "Internal server error";

    return res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errormiddleware;

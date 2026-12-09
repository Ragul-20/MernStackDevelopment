const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Verify Bearer JWT token and attach authenticated user summary to req.user.
 */
const authmiddleware = async (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error"
            });
        }

        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token required"
            });
        }

        const token = authHeader.split(" ")[1]?.trim();
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token required"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("_id role");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }

        req.user = {
            id: user._id.toString(),
            role: user.role
        };

        next();
    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        return next(error);
    }
};

module.exports = authmiddleware;

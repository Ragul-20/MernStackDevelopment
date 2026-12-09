const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    message: {
        success: false,
        message: "Too many requests, please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: {
        success: false,
        message: "Too many authentication attempts, please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

module.exports = apiLimiter;
module.exports.authLimiter = authLimiter;

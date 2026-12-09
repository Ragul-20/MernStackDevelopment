const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} = require("../controller/authController");
const authmiddleware = require("../middleware/authmiddleware");
const { authLimiter } = require("../middleware/ratelimitmiddleware");

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/me", authmiddleware, getCurrentUser);

module.exports = router;

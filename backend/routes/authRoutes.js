
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controller/authController");

const {
    getusers
} = require("../controller/userController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get(
    "/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getusers
);

module.exports = router;

const express = require("express");
const router = express.Router();

const {
    getusers,
    getuserdata
} = require("../controller/userController");

const authmiddleware = require("../middleware/authmiddleware");
router.get("/getuser", authmiddleware, getusers);
router.get("/getuserdata", authmiddleware, getuserdata);

module.exports = router;

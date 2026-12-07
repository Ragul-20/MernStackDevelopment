const express = require("express");
const router = express.Router();

const {
    getusers,
    getuserdata,
    updateuserprofile
} = require("../controller/userController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.get("/getuser", authmiddleware, getusers);

router.get("/getuserdata", authmiddleware, getuserdata);

router.patch(
    "/updateuserprofile",
    authmiddleware,
    authorizedrole("admin"),
    updateuserprofile
);

module.exports = router;
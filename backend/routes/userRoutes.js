const express = require("express")
const router = express.Router();

const {registerUser, loginUser, getUsers} = require("../controller/userController")


router.post("/register",registerUser);
router.post("/login",loginUser);
router.get("/getusers",getUsers)

router.get("/get", (req, res) => {
    res.json({ success: true, message: "API working" });
});

module.exports = router;




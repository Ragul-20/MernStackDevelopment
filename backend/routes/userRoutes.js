const express = require("express")
const router = express.Router();

const {registerUser, loginUser} = require("../controller/userController")

router.post("/register",registerUser);
router.post("/login",loginUser);

router.get("/get", (req, res) => {
    res.json({ success: true, message: "API working" });
});

module.exports = router;




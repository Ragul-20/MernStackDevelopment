
const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");

const {
    getSettings,
    updateProfile,
    changePassword,
    updatePreferences
} = require("../controller/settingsController");

// All settings routes require authentication.
router.use(authmiddleware);

router.get("/", getSettings);
router.put("/profile", updateProfile);
router.put("/password", changePassword);
router.put("/preferences", updatePreferences);

module.exports = router;

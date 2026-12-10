const express = require("express");
const router = express.Router();

const {
    getusers,
    getuserbyid,
    updateuserprofile,
    updateOwnProfile,
    uploadProfilePhoto,
    getProfilePhoto,
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controller/userController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadmiddleware");
router.get(
    "/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getusers
);
router.get(
    "/getUserById",
    authmiddleware,
    getuserbyid
);
router.patch(
    "/updateuserprofile",
    authmiddleware,
    authorizedrole("admin"),
    updateuserprofile
);

router.patch(
    "/profile",
    authmiddleware,
    updateOwnProfile
);

router.post(
    "/upload-profile-photo",
    authmiddleware,
    upload.single("profilePhoto"),
    uploadProfilePhoto
);

router.get(
    "/get-profile-photo",
    authmiddleware,
    getProfilePhoto
);

router.post(
    "/tasks",
    authmiddleware,
    createTask
);
router.get(
    "/tasks",
    authmiddleware,
    getTasks
);

router.get(
    "/tasks/:id",
    authmiddleware,
    getTaskById
);
router.put(
    "/tasks/:id",
    authmiddleware,
    updateTask
);
router.delete(
    "/tasks/:id",
    authmiddleware,
    deleteTask
);

module.exports = router;

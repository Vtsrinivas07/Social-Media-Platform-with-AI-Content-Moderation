const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const followController = require("../controllers/followController");
const auth = require("../middleware/auth");

const upload = require("../middleware/upload");

// Profile routes
router.get("/:username", profileController.getProfile);
router.put("/update", auth, upload.single("profileImage"), profileController.updateProfile);

// Follow routes
router.post("/follow/:id", auth, followController.followUser);
router.post("/unfollow/:id", auth, followController.unfollowUser);

module.exports = router;

const express = require("express");
const multer = require("multer");
const path = require("path");
const authMiddleware = require("../middleware/authMiddleware");
const profileController = require("../controllers/userController");

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}${ext}`);
  },
});
const upload = multer({ storage });

// Routes
router.get("/profile", authMiddleware, profileController.getProfile);
router.put("/profile", authMiddleware, profileController.updateProfile);
router.post(
  "/profile/upload-avatar",
  upload.single("avatar"),
  authMiddleware,
  profileController.uploadAvatar
);
router.patch(
  "/profile/change-password",
  authMiddleware,
  profileController.changePassword
);

module.exports = router;

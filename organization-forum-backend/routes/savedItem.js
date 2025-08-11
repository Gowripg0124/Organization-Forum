const express = require("express");
const router = express.Router();
const savedItemController = require("../controllers/savedItemController.js");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/save", authMiddleware, savedItemController.saveItem); // Save
router.delete("/unsave", authMiddleware, savedItemController.unsaveItem); // Unsave
router.get("/saved", authMiddleware, savedItemController.getSavedItems); // Get saved list

module.exports = router;

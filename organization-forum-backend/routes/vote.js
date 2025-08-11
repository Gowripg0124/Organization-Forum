const express = require("express");
const router = express.Router();
const voteController = require("../controllers/voteController");

router.post("/:id/vote", voteController.voteItem);

module.exports = router;

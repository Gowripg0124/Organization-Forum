const express = require("express");
const router = express.Router();
const answerController = require("../controllers/answerController");

router.post("/question/:id/answers", answerController.addAnswer);

module.exports = router;

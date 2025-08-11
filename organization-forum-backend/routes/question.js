const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer();

const {
  createQuestion,
  getQuestions,
  getQuestionDetail,
  getTopVotedQuestions,
} = require("../controllers/questionController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/question/create", authMiddleware, upload.none(), createQuestion); // POST /api/questions
router.get("/questions", getQuestions); // GET /api/questions
router.get("/question/top", getTopVotedQuestions);
router.get("/question/:id", getQuestionDetail);

module.exports = router;

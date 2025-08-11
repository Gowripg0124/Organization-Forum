const express = require("express");
const router = express.Router();

const authRoutes = require("./auth");
const profileRoutes = require("./profile");
const passwordRoutes = require("./password");
const questionRoutes = require("./question");
const TagRoutes = require("./tag");
const voteRoutes = require("./vote");
const answerRoutes = require("./answer");
const saveItemRoutes = require("./savedItem");

router.use(authRoutes);
router.use(profileRoutes);
router.use(passwordRoutes);
router.use(questionRoutes);
router.use(TagRoutes);
router.use(voteRoutes);
router.use(answerRoutes);
router.use(saveItemRoutes);

module.exports = router;

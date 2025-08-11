const Question = require("../models/Question");
const Tag = require("../models/Tag");
const QuestionTag = require("../models/QuestionTag");
const Answer = require("../models/Answer");
const Vote = require("../models/Vote");
const SavedItem = require("../models/SavedItem");
const { getTagDescriptionFromWikipedia } = require("../utils/generateTagDesc");
const moment = require("moment");
const { validateFields } = require("../utils/validateFields");
const { success, error, serverError } = require("../utils/responseHandler");

// CREATE a question
exports.createQuestion = async (req, res) => {
  const { title, description, tags, user_id } = req.body;

  // Validation
  const validationError = validateFields(req.body, [
    "title",
    "description",
    "tags",
    "user_id",
  ]);
  if (validationError) return error(res, validationError);

  if (!Array.isArray(tags) || tags.length === 0) {
    return error(res, "At least one tag is required");
  }

  try {
    const question = new Question({
      title,
      description,
      user_id,
      created_at: new Date(),
    });

    const savedQuestion = await question.save();

    // Handle tags
    if (tags && tags.length > 0) {
      for (let tagName of tags) {
        tagName = tagName.trim().toLowerCase();
        let tag = await Tag.findOne({ name: tagName });

        // Inside the loop when tag is not found
        if (!tag) {
          const desc = await getTagDescriptionFromWikipedia(tagName);

          tag = await new Tag({
            name: tagName,
            description: desc,
            count: 1,
          }).save();
        } else {
          // Increment tag usage count if already exists
          await Tag.updateOne({ _id: tag._id }, { $inc: { count: 1 } });
        }

        await QuestionTag.create({
          question_id: savedQuestion._id,
          tag_id: tag._id,
        });
      }
    }

    return success(
      res,
      "Question created successfully",
      { question: savedQuestion },
      201
    );
  } catch (err) {
    return serverError(res, err, "Failed to create question");
  }
};

// GET all questions with pagination
exports.getQuestions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Question.countDocuments();

    const questions = await Question.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user_id", "name")
      .lean();

    const questionIds = questions.map((q) => q._id);

    // Fetch all question-tag links
    const questionTags = await QuestionTag.find({
      question_id: { $in: questionIds },
    }).lean();

    const allTags = await Tag.find().lean();

    const tagMap = {};
    allTags.forEach((tag) => {
      tagMap[tag._id.toString()] = tag.name;
    });

    const groupedTags = {};
    questionTags.forEach((qt) => {
      const qid = qt.question_id.toString();
      const tagName = tagMap[qt.tag_id.toString()];
      if (!groupedTags[qid]) groupedTags[qid] = [];
      groupedTags[qid].push(tagName);
    });

    // Fetch answer counts
    const answers = await Answer.aggregate([
      { $match: { question_id: { $in: questionIds } } },
      { $group: { _id: "$question_id", count: { $sum: 1 } } },
    ]);

    // Fetch vote counts using correct field: vote_type
    const votes = await Vote.aggregate([
      { $match: { question_id: { $in: questionIds } } },
      { $group: { _id: "$question_id", count: { $sum: "$vote_type" } } },
    ]);

    const answerMap = {};
    answers.forEach((a) => {
      answerMap[a._id.toString()] = a.count;
    });

    const voteMap = {};
    votes.forEach((v) => {
      voteMap[v._id.toString()] = v.count;
    });

    // Attach tags, vote/answer counts, and "askedAgo" to each question
    const results = questions.map((q) => {
      const qid = q._id.toString();
      return {
        ...q,
        tags: groupedTags[qid] || [],
        votes: voteMap[qid] || 0,
        answers: answerMap[qid] || 0,
        views: q.views || 0,
        askedAgo: moment(q.createdAt).fromNow(),
      };
    });

    return success(res, null, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      questions: results,
    });
  } catch (err) {
    return serverError(res, err, "Failed to fetch questions");
  }
};

//get the questions data for the specific question
exports.getQuestionDetail = async (req, res) => {
  try {
    const questionId = req.params.id;
    const userId = req.query.user_id;

    // Increment view count by 1
    await Question.findByIdAndUpdate(
      questionId,
      { $inc: { views: 1 } }, // increment
      { new: true }
    );

    // Fetch question
    const question = await Question.findById(questionId)
      .populate("user_id", "name")
      .lean();

    if (!question) return error(res, "Question not found", 404);

    // Get question vote count
    const questionVotes = await Vote.find({ question_id: question._id }).lean();
    question.votes = questionVotes.reduce((sum, v) => sum + v.vote_type, 0);

    // Get user vote for this question
    const userQuestionVote = questionVotes.find(
      (v) => v.user_id.toString() === userId
    );
    question.userVote = userQuestionVote?.vote_type || 0;

    // Get saved status for question
    const questionSaved = await SavedItem.findOne({
      user_id: userId,
      question_id: question._id,
    });
    question.isSaved = !!questionSaved;

    // Add askedAgo
    question.askedAgo = moment(question.createdAt).fromNow();

    // Get answers
    const answers = await Answer.find({ question_id: questionId })
      .populate("user_id", "name")
      .lean();

    const answerIds = answers.map((a) => a._id);

    // Get votes for all answers
    const answerVotes = await Vote.find({
      answer_id: { $in: answerIds },
    }).lean();

    //  Map votes to each answer
    const voteCountMap = {};
    const userVoteMap = {};

    answerVotes.forEach((vote) => {
      const id = vote.answer_id.toString();
      voteCountMap[id] = (voteCountMap[id] || 0) + vote.vote_type;

      if (vote.user_id.toString() === userId) {
        userVoteMap[id] = vote.vote_type;
      }
    });

    // Get saved answers
    const savedAnswers = await SavedItem.find({
      user_id: userId,
      answer_id: { $in: answerIds },
    }).lean();

    const savedAnswerIds = new Set(
      savedAnswers.map((s) => s.answer_id.toString())
    );

    // Format answers
    const answersWithVotes = answers.map((ans) => ({
      ...ans,
      votes: voteCountMap[ans._id.toString()] || 0,
      userVote: userVoteMap[ans._id.toString()] || 0,
      isSaved: savedAnswerIds.has(ans._id.toString()),
      answeredAgo: moment(ans.createdAt).fromNow(),
    }));

    return success(res, null, {
      question,
      answers: answersWithVotes,
    });
  } catch (err) {
    return serverError(res, err, "Failed to fetch question");
  }
};

//get top questions based on the vote
exports.getTopVotedQuestions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const result = await Question.aggregate([
      {
        $lookup: {
          from: "votes",
          localField: "_id",
          foreignField: "question_id",
          as: "votes",
        },
      },
      {
        $addFields: {
          voteCount: { $sum: "$votes.vote_type" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      // Get answers for each question
      {
        $lookup: {
          from: "answers",
          localField: "_id",
          foreignField: "question_id",
          as: "answers",
        },
      },
      {
        $addFields: {
          answerCount: { $size: "$answers" },
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          description: 1,
          createdAt: "$createdAt",
          voteCount: { $ifNull: ["$voteCount", 0] },
          answerCount: 1,
          views: 1,
          user: {
            name: "$user.name",
            _id: "$user._id",
          },
        },
      },
      {
        $sort: { voteCount: -1, createdAt: -1 },
      },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: "count" }],
        },
      },
    ]);

    const questions = result[0].data;

    // Add askedAgo to each question
    questions.forEach((q) => {
      if (q.createdAt) {
        q.askedAgo = moment(q.createdAt).fromNow();
      }
    });

    const total = result[0].totalCount[0]?.count || 0;
    const totalPages = Math.ceil(total / limit);

    return success(res, null, {
      questions,
      pagination: { page, limit, totalPages, totalItems: total },
    });
  } catch (err) {
    return serverError(res, err, "Failed to fetch top questions");
  }
};

const Tag = require("../models/Tag");
const Question = require("../models/Question");
const QuestionTag = require("../models/QuestionTag");
const { success, serverError } = require("../utils/responseHandler");

exports.getTags = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Tag.countDocuments();

    const tags = await Tag.find().skip(skip).limit(limit).lean();

    // Time ranges
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    // Get question-tag links
    const tagIds = tags.map((tag) => tag._id);
    const tagLinks = await QuestionTag.find({
      tag_id: { $in: tagIds },
    }).lean();

    const questionIds = tagLinks.map((qt) => qt.question_id);

    // Get related questions with creation date
    const relatedQuestions = await Question.find(
      { _id: { $in: questionIds } },
      { created_at: 1 }
    ).lean();

    const questionCreatedAtMap = {};
    relatedQuestions.forEach((q) => {
      questionCreatedAtMap[q._id.toString()] = q.created_at;
    });

    // Build askedToday and askedThisWeek counts
    const tagStats = {};

    tagLinks.forEach((link) => {
      const tagId = link.tag_id.toString();
      const createdAt = questionCreatedAtMap[link.question_id.toString()];
      if (!createdAt) return;

      if (!tagStats[tagId]) {
        tagStats[tagId] = { askedToday: 0, askedThisWeek: 0 };
      }

      if (createdAt >= todayStart) tagStats[tagId].askedToday++;
      if (createdAt >= weekStart) tagStats[tagId].askedThisWeek++;
    });

    // Final formatted tags
    const tagList = tags.map((tag) => {
      const stats = tagStats[tag._id.toString()] || {
        askedToday: 0,
        askedThisWeek: 0,
      };
      return {
        name: tag.name,
        description: tag.description,
        totalQuestions: tag.count || 0,
        askedToday: stats.askedToday,
        askedThisWeek: stats.askedThisWeek,
      };
    });

    return success(res, null, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      tags: tagList,
    });
  } catch (error) {
    return serverError(res, err, "Failed to fetch tags");
  }
};

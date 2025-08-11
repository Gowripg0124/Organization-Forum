const SavedItem = require("../models/SavedItem");
const { success, error, serverError } = require("../utils/responseHandler");
const moment = require("moment");

// Save a question or answer
exports.saveItem = async (req, res) => {
  try {
    const { question_id, answer_id } = req.body;
    const user_id = req.user?._id;

    if (!user_id) return error(res, "No token provided", 401);

    if (!question_id && !answer_id) {
      return error(res, "Provide question or answer ID", 400);
    }

    const existing = await SavedItem.findOne({
      user_id,
      question_id,
      answer_id,
    });
    if (existing) return error(res, "Already saved", 400);

    const item = new SavedItem({ user_id, question_id, answer_id });
    await item.save();

    return success(res, "Saved successfully");
  } catch (err) {
    return serverError(res, err, "Failed to save item");
  }
};

// Unsave a question or answer
exports.unsaveItem = async (req, res) => {
  try {
    const { question_id, answer_id } = req.body;
    const user_id = req.user._id;

    const deleted = await SavedItem.findOneAndDelete({
      user_id,
      question_id,
      answer_id,
    });

    if (!deleted) {
      return error("Item not found in saved list", 400);
    }

    return success(res, "Removed from Saved");
  } catch (err) {
    return serverError(res, err, "Failed to unsave");
  }
};

// Get all saved items for the logged-in user
exports.getSavedItems = async (req, res) => {
  try {
    const user_id = req.user._id;

    const items = await SavedItem.find({ user_id })
      .sort({ createdAt: -1 })
      .populate({
        path: "question_id",
        populate: { path: "user_id", select: "name" },
      })
      .populate({
        path: "answer_id",
        populate: [
          { path: "user_id", select: "name" },
          {
            path: "question_id",
            populate: { path: "user_id", select: "name" },
          },
        ],
      })
      .lean();

    // Attach askedAgo & answeredAgo
    items.forEach((item) => {
      if (item.question_id) {
        item.question_id.askedAgo = moment(
          item.question_id.createdAt
        ).fromNow();
      }

      if (item.answer_id) {
        const q = item.answer_id.question_id;
        if (q) {
          q.askedAgo = moment(q.createdAt).fromNow();
        }
        item.answer_id.answeredAgo = moment(item.answer_id.createdAt).fromNow();
      }
    });

    return res.json({
      success: true,
      data: {
        saved: items,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch saved items",
      error: err.message,
    });
  }
};

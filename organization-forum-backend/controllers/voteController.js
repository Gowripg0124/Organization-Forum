const Vote = require("../models/Vote");
const { success, error, serverError } = require("../utils/responseHandler");

exports.voteItem = async (req, res) => {
  try {
    const userId = req.body.user_id;
    const { type, target, targetId } = req.body; // target = "question" | "answer"

    const voteFilter = {
      user_id: userId,
    };

    if (target === "question") {
      voteFilter.question_id = targetId;
    } else if (target === "answer") {
      voteFilter.answer_id = targetId;
    } else {
      return error(res, "Invalid vote target", 400);
    }

    const existing = await Vote.findOne(voteFilter);

    if (existing) {
      if (existing.vote_type === type) {
        await Vote.findByIdAndDelete(existing._id);
        return success(res, "Vote removed");
      } else {
        existing.vote_type = type;
        await existing.save();
        return success(res, "Vote updated");
      }
    }

    const vote = new Vote({
      user_id: userId,
      vote_type: type,
      question_id: target === "question" ? targetId : null,
      answer_id: target === "answer" ? targetId : null,
    });

    await vote.save();
    return success(res, "Vote submitted successfully");
  } catch (err) {
    return serverError(res, err, "Failed to submit vote");
  }
};

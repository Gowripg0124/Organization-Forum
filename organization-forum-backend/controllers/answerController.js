const { validateFields } = require("../utils/validateFields");
const { success, error, serverError } = require("../utils/responseHandler");
const Answer = require("../models/Answer");

//add answer
exports.addAnswer = async (req, res) => {
  try {
    const { description, user_id } = req.body;
    const { id: question_id } = req.params;

    const validationError = validateFields(req.body, [
      "description",
      "user_id",
    ]);
    if (validationError) return error(res, validationError);

    const answer = new Answer({ description, user_id, question_id });
    await answer.save();

    return success(res, "Answer submitted", { answer }, 201);
  } catch (err) {
    return serverError(res, err, "Failed to submit answer");
  }
};

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { validateFields } = require("../utils/validateFields");
const { success, error, serverError } = require("../utils/responseHandler");

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();

    if (user?.avatar_url) {
      user.avatar_url = `${req.protocol}://${req.get("host")}${
        user.avatar_url
      }`;
    }

    return success(res, null, user);
  } catch (err) {
    return serverError(res, err, "Failed to get profile");
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const validationError = validateFields(req.body, ["name", "bio"]);
    if (validationError) return error(res, validationError);

    const { name, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio },
      { new: true }
    );
    return success(res, "Profile Updated", user);
  } catch (err) {
    return serverError(res, err, "Failed to update profile");
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return error(res, "User not found", 404);

    // Delete old image
    if (user.avatar_url) {
      const oldImagePath = path.join(__dirname, "../", user.avatar_url);
      fs.unlink(oldImagePath, (err) => {
        if (err) console.warn(" Failed to delete old avatar:", err.message);
      });
    }

    // Save new image path
    const newAvatarUrl = `/uploads/${req.file.filename}`;
    user.avatar_url = newAvatarUrl;
    await user.save();

    return success(res, null, { avatar_url: newAvatarUrl });
  } catch (err) {
    return serverError(res, err, "Failed to upload avatar");
  }
};

exports.changePassword = async (req, res) => {
  try {
    const validationError = validateFields(req.body, [
      "currentPassword",
      "newPassword",
    ]);
    if (validationError) return error(res, validationError);

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return error(res, "User not found", 404);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return error(res, "Incorrect current password.");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordUpdatedAt = new Date();
    await user.save();

    return success(res, "Password updated successfully");
  } catch (err) {
    return serverError(res, err, "Failed to change password");
  }
};

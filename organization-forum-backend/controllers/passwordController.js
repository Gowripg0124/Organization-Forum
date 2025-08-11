const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const { validateFields } = require("../utils/validateFields");
const { success, error, serverError } = require("../utils/responseHandler");

exports.forgotPassword = async (req, res) => {
  try {
    // Validate email
    const validationError = validateFields(req.body, ["email"]);
    if (validationError) return error(res, validationError);

    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) return error(res, "User not found");

    const token = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Organization Forum" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Reset Your Password - Organization Forum",
      html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
        <div style="max-width: 600px; margin: auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
          <h2 style="color: #333;">Reset Your Password</h2>
          <p>Hi <strong>${user.name}</strong>,</p>
          <p>We received a request to reset your password for your Organization Forum account. Click the button below to set a new password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p>If you didn’t request this, you can safely ignore this email. This reset link will expire in 1 hour.</p>
          <p>Thanks,<br/>The Organization Forum Team</p>
          <hr style="margin-top: 30px;">
          <p style="font-size: 12px; color: #999;">If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="font-size: 12px; color: #555;"><a href="${resetUrl}">${resetUrl}</a></p>
        </div>
      </div>
      `,
    });

    return success(res, "Reset link sent to email", {}, 201);
  } catch (err) {
    return serverError(res, err, "Failed to process request");
  }
};

exports.resetPassword = async (req, res) => {
  try {
    // Validate new password
    const validationError = validateFields(req.body, ["newPassword"]);
    if (validationError) return error(res, validationError);

    const { newPassword } = req.body;
    const user = await User.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return error(res, "Token invalid or expired");
    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame)
      return error(
        res,
        "New password cannot be same as the previous password."
      );

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.passwordUpdatedAt = new Date();
    await user.save();

    return success(res, "Password reset successfully", {}, 201);
  } catch (err) {
    return serverError(res, err, "Failed to reset password");
  }
};

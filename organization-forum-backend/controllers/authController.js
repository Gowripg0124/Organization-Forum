const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { validateFields } = require("../utils/validateFields");
const { success, error, serverError } = require("../utils/responseHandler");

// Signup
exports.signup = async (req, res) => {
  try {
    const validationError = validateFields(req.body, [
      "name",
      "email",
      "password",
    ]);
    if (validationError) return error(res, validationError);

    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return error(res, "User already exists");

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword });

    return success(res, "Signup successful", {}, 201);
  } catch (err) {
    return serverError(res, err, "Signup failed");
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const validationError = validateFields(req.body, ["email", "password"]);
    if (validationError) return error(res, validationError);

    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return error(res, "Invalid credentials - wrong email");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return error(res, "Password doesn't match");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });
    return success(res, "Login successful", {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    return serverError(res, err, "Login failed");
  }
};

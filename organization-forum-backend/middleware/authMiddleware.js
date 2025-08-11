const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { error, serverError } = require("../utils/responseHandler");

module.exports = async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return error(res, "No token provided", 403);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id username");

    if (!user) return error(res, "User not found", 401);

    req.user = user; // Attach user to request
    next();
  } catch {
    return error(res, "Invalid token", 401);
  }
};

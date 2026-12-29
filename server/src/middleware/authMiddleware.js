const jwt = require("jsonwebtoken");

const User = require("../models/User");

function protect(req, res, next) {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
}

function optionalAuth(req, res, next) {
  try {
    const token = req.cookies.token;

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch {
    req.user = null;
    next();
  }
}

/**
 * Admin-only guard. Use AFTER `protect`.
 *
 * The token only carries the user id, so the role is always read from the
 * database. It is never trusted from the client.
 */
async function adminOnly(req, res, next) {
  try {
    const user = await User.findById(req.user?.userId).select("role");

    if (!user || user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  protect,
  optionalAuth,
  adminOnly,
};
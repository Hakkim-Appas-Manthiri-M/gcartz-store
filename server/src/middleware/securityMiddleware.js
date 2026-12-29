const rateLimit = require("express-rate-limit");

const isLocalhost = (req) => {
  const ip = req.ip || "";
  return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
};

const isDev = process.env.NODE_ENV !== "production";

/**
 * General API limiter.
 * Generous for normal browsing and page refreshes (especially public GETs),
 * while still protecting the server against abusive request floods.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) =>
    // Avoid blocking developers or rapid local refreshes while testing
    (isDev && isLocalhost(req)) ||
    // Public read-only catalog routes can be refreshed freely
    (req.method === "GET" && req.path.startsWith("/games")),
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

module.exports = {
  apiLimiter,
};

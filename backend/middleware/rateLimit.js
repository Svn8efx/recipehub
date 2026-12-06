const rateLimit = require("express-rate-limit");

// Limits how many requests one IP address can send in a time window.
// This stops someone from guessing passwords by trying thousands of them.
// The error is sent as { message } so the frontend shows it like any other error.

// Login and register: 10 failed attempts per 15 minutes per IP.
// Successful logins are not counted, so normal users never hit the limit.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts. Please wait 15 minutes and try again." },
});

// Refresh: more generous, because the frontend calls it automatically every 15 minutes.
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." },
});

module.exports = { authLimiter, refreshLimiter };

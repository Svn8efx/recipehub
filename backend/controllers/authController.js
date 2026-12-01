const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { asyncHandler, fail } = require("../utils/helpers");

// Two tokens:
// - access token: short life (15 minutes), sent with every request in the Authorization header
// - refresh token: long life (7 days), only used to get a new access token
const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || "15m";
const REFRESH_EXPIRES = "7d";
const refreshSecret = () => process.env.JWT_REFRESH_SECRET || `${process.env.JWT_SECRET}-refresh`;

const createAccessToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: ACCESS_EXPIRES });
const createRefreshToken = (user) =>
  jwt.sign({ id: user._id, jti: crypto.randomUUID() }, refreshSecret(), { expiresIn: REFRESH_EXPIRES });

// We store only a hash of each refresh token, so a leaked database does not leak usable tokens.
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// Creates both tokens and remembers the refresh token (keeps the last 5 per user).
const issueTokens = async (user) => {
  const token = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  await User.updateOne({ _id: user._id }, { $push: { refreshTokens: { $each: [hashToken(refreshToken)], $slice: -5 } } });
  return { token, refreshToken };
};

// The user data we send to the frontend (never the password)
const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  favourites: user.favourites,
});

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (name.length < 2) fail(res, 400, "Name must be at least 2 characters");
  if (!/^\S+@\S+\.\S+$/.test(email)) fail(res, 400, "Please enter a valid email");
  if (password.length < 6) fail(res, 400, "Password must be at least 6 characters");

  const existing = await User.findOne({ email });
  if (existing) fail(res, 400, "An account with this email already exists");

  // Never store the plain password: hash it with bcrypt first.
  const hashedPassword = await bcrypt.hash(password, 10);
  // New accounts are always normal users. Admins are created by the seed script.
  const user = await User.create({ name, email, password: hashedPassword });

  res.status(201).json({ ...(await issueTokens(user)), user: userResponse(user) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) fail(res, 400, "Email and password are required");

  const user = await User.findOne({ email }).select("+password");
  const passwordMatches = user && (await bcrypt.compare(password, user.password));
  if (!passwordMatches) fail(res, 401, "Incorrect email or password");

  res.json({ ...(await issueTokens(user)), user: userResponse(user) });
});

// POST /api/auth/refresh   body: { refreshToken }
// Swaps a valid refresh token for a new access token AND a new refresh token (rotation).
// The old refresh token stops working, so a stolen copy cannot be reused.
const refresh = asyncHandler(async (req, res) => {
  const oldToken = String(req.body.refreshToken || "");
  if (!oldToken) fail(res, 400, "Refresh token is required");

  let decoded;
  try {
    decoded = jwt.verify(oldToken, refreshSecret());
  } catch (error) {
    fail(res, 401, "Your session has expired. Please log in again");
  }

  const oldHash = hashToken(oldToken);
  const user = await User.findById(decoded.id).select("+refreshTokens");
  if (!user || !user.refreshTokens.includes(oldHash)) fail(res, 401, "Your session has expired. Please log in again");

  const token = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  user.refreshTokens = user.refreshTokens.filter((h) => h !== oldHash);
  user.refreshTokens.push(hashToken(refreshToken));
  user.refreshTokens = user.refreshTokens.slice(-5);
  await user.save();

  res.json({ token, refreshToken });
});

// POST /api/auth/logout   body: { refreshToken }
// Removes the refresh token, so it cannot be used again. Works even if the access token has expired.
const logout = asyncHandler(async (req, res) => {
  const refreshToken = String(req.body.refreshToken || "");
  if (refreshToken) {
    const hash = hashToken(refreshToken);
    await User.updateOne({ refreshTokens: hash }, { $pull: { refreshTokens: hash } });
  }
  res.json({ message: "Logged out" });
});

// GET /api/auth/me  (used by the frontend to restore the session after a refresh)
const getMe = (req, res) => {
  res.json({ user: userResponse(req.user) });
};

module.exports = { register, login, refresh, logout, getMe };

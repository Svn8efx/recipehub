const express = require("express");
const { register, login, refresh, logout, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { authLimiter, refreshLimiter } = require("../middleware/rateLimit");

const router = express.Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/refresh", refreshLimiter, refresh);
router.post("/logout", logout);
router.get("/me", protect, getMe);

module.exports = router;

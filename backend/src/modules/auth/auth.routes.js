const express = require("express");
const { validate } = require("../../middleware/validation.middleware");
const { authRequired } = require("../../middleware/auth.middleware");
const { authLimiter } = require("../../middleware/rateLimit.middleware");
const {
  registerSchema,
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  googleOAuthSchema,
} = require("./auth.validation");
const {
  register,
  login,
  refresh,
  logout,
  requestEmailOtp,
  verifyEmailOtp,
  googleOAuth,
} = require("./auth.controller");

const router = express.Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/refresh", refresh);
router.post("/logout", authRequired, logout);
router.post("/oauth/google", authLimiter, validate(googleOAuthSchema), googleOAuth);
router.post("/verify-email/request-otp", validate(otpRequestSchema), requestEmailOtp);
router.post("/verify-email/confirm-otp", validate(otpVerifySchema), verifyEmailOtp);

module.exports = router;

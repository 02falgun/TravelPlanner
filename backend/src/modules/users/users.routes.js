const express = require("express");
const User = require("../../models/User");
const Profile = require("../../models/Profile");
const Review = require("../../models/Review");
const { authRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/me", authRequired, async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  return res.json({
    id: String(req.user._id),
    email: req.user.email,
    username: req.user.username,
    role: req.user.role,
    isEmailVerified: req.user.isEmailVerified,
    profile,
  });
});

router.patch("/me", authRequired, async (req, res) => {
  const allowed = ["email", "username"];
  for (const key of allowed) {
    if (req.body[key]) req.user[key] = req.body[key];
  }
  await req.user.save();
  return res.json({ success: true });
});

router.get("/:id/profile", authRequired, async (req, res) => {
  const user = await User.findById(req.params.id).select("username");
  if (!user) return res.status(404).json({ code: "NOT_FOUND", message: "User not found" });
  const profile = await Profile.findOne({ user: user._id });
  const reviews = await Review.find({ toUser: user._id }).limit(20);
  return res.json({ user, profile, reviews });
});

module.exports = router;

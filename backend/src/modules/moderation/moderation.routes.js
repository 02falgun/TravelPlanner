const express = require("express");
const Report = require("../../models/Report");
const User = require("../../models/User");
const { authRequired, adminRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.post("/reports", authRequired, async (req, res) => {
  const report = await Report.create({
    reporter: req.user._id,
    targetUser: req.body.targetUser,
    reason: req.body.reason,
    details: req.body.details || "",
  });
  return res.status(201).json(report);
});

router.post("/users/:id/block", authRequired, async (req, res) => {
  if (!req.user.blockedUsers.some((id) => String(id) === req.params.id)) {
    req.user.blockedUsers.push(req.params.id);
    await req.user.save();
  }
  return res.json({ success: true });
});

router.post("/users/:id/unblock", authRequired, async (req, res) => {
  req.user.blockedUsers = req.user.blockedUsers.filter((id) => String(id) !== req.params.id);
  await req.user.save();
  return res.json({ success: true });
});

router.get("/reports", authRequired, async (_req, res) => {
  const reports = await Report.find().sort({ createdAt: -1 }).limit(200);
  return res.json(reports);
});

router.post("/admin/users/:id/status", authRequired, adminRequired, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ code: "NOT_FOUND", message: "User not found" });
  user.isBlocked = Boolean(req.body.isBlocked);
  await user.save();
  return res.json({ success: true, isBlocked: user.isBlocked });
});

module.exports = router;

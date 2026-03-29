const express = require("express");
const Match = require("../../models/Match");
const { authRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/personalized", authRequired, async (req, res) => {
  const suggestions = await Match.find({ sourceUser: req.user._id, status: "suggested" })
    .sort({ score: -1, createdAt: -1 })
    .limit(20);
  return res.json(suggestions);
});

module.exports = router;

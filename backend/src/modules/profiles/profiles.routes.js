const express = require("express");
const Profile = require("../../models/Profile");
const { authRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/me", authRequired, async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  return res.json(profile);
});

router.patch("/me", authRequired, async (req, res) => {
  const profile = await Profile.findOneAndUpdate(
    { user: req.user._id },
    { $set: req.body },
    { new: true, upsert: true }
  );
  return res.json(profile);
});

module.exports = router;

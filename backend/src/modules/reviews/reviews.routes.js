const express = require("express");
const Review = require("../../models/Review");
const { authRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.post("/", authRequired, async (req, res) => {
  const review = await Review.create({
    fromUser: req.user._id,
    toUser: req.body.toUser,
    trip: req.body.trip,
    rating: req.body.rating,
    comment: req.body.comment || "",
  });
  return res.status(201).json(review);
});

router.get("/user/:userId", authRequired, async (req, res) => {
  const reviews = await Review.find({ toUser: req.params.userId }).sort({ createdAt: -1 });
  return res.json(reviews);
});

module.exports = router;

const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: "Trip", index: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

reviewSchema.index({ fromUser: 1, toUser: 1, trip: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);

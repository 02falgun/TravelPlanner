const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    sourceUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    score: { type: Number, index: true },
    breakdown: {
      cosine: Number,
      proximity: Number,
      timeOverlap: Number,
      interestOverlap: Number,
    },
    status: { type: String, enum: ["suggested", "accepted", "rejected"], default: "suggested" },
  },
  { timestamps: true }
);

matchSchema.index({ sourceUser: 1, targetUser: 1 }, { unique: true });

module.exports = mongoose.model("Match", matchSchema);
